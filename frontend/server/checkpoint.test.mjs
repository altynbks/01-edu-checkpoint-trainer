import assert from "node:assert/strict";
import test from "node:test";
import { attempt, checkpoint, profile } from "./checkpoint.mjs";

function mockServices(t) {
  const store = new Map();
  process.env.UPSTASH_REDIS_REST_URL = "https://storage.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "fixture";
  process.env.SUPABASE_URL = "https://auth.example";
  process.env.SUPABASE_PUBLISHABLE_KEY = "public-fixture";
  t.after(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_PUBLISHABLE_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });
  t.mock.method(globalThis, "fetch", async (url, { body, headers }) => {
    if (new URL(url).origin === "https://auth.example") {
      if (headers.Authorization === "Bearer github-user" || headers.Authorization === "Bearer email-user") {
        return Response.json({ id: "a1234567-1234-1234-1234-123456789abc" });
      }
      if (headers.Authorization === "Bearer second-user") {
        return Response.json({ id: "b1234567-1234-1234-1234-123456789abc" });
      }
      return Response.json({}, { status: 401 });
    }
    const [name, key, value, ...options] = JSON.parse(body);
    let result;
    if (name === "GET") result = store.get(key) ?? null;
    if (name === "SET") {
      result = options.includes("NX") && store.has(key) ? null : "OK";
      if (result) store.set(key, value);
    }
    if (name === "EVAL") {
      const [lock, ...args] = options;
      const [session, token, previous, next] = value >= 2 ?
        [args[0], ...args.slice(value - 1)] : [null, ...args];
      result = 0;
      if (value === 1 && args.length === 2) {
        if (store.get(lock) === args[0]) {
          store.set(lock, args[1]);
          result = 1;
        }
      } else if (store.get(lock) === token) {
        if (!session) result = Number(store.delete(lock));
        else if (store.get(session) === previous) {
          store.set(session, next);
          result = 1;
        }
      }
    }
    return Response.json({ result });
  });

  return store;
}

test("persists guest progress and rejects duplicate and out-of-order attempts", async t => {
  const store = mockServices(t);
  const base = "https://trainer.example";
  const opened = await checkpoint(new Request(`${base}/api/checkpoint`));
  const first = await opened.json();
  const headers = { Cookie: opened.headers.get("set-cookie").split(";")[0] };
  const submit = (problemId, mode, judge) => attempt(new Request(`${base}/run`, {
    method: "POST", headers, body: JSON.stringify({ problemId, mode, code: "example" }),
  }), judge);
  const accepted = async () => ({ status: "Accepted" });

  assert.equal(first.level, 1);
  assert.equal(first.expired, false);
  assert.ok(first.expiresAt > first.serverNow);
  const restart = () => checkpoint(new Request(`${base}/api/checkpoint`, { method: "POST", headers }), true);
  assert.equal((await restart()).status, 409);
  assert.equal((await submit(60, "submit", accepted)).status, 409);
  assert.equal((await (await submit(first.problemId, "run", accepted)).json()).checkpoint.level, 1);
  assert.equal((await (await submit(first.problemId, "submit", async () => ({ status: "Wrong Answer" }))).json()).checkpoint.level, 1);

  let resolveJudge;
  let judgeStarted;
  const started = new Promise(resolve => { judgeStarted = resolve; });
  const pending = submit(first.problemId, "submit", () => new Promise(resolve => {
    resolveJudge = resolve;
    judgeStarted();
  }));
  await started;
  assert.equal((await submit(first.problemId, "submit", accepted)).status, 409);
  resolveJudge({ status: "Accepted" });
  assert.equal((await (await pending).json()).checkpoint.level, 2);
  assert.equal((await submit(first.problemId, "submit", accepted)).status, 409);
  assert.equal((await (await checkpoint(new Request(`${base}/api/checkpoint`, { headers }))).json()).level, 2);

  const savedKey = [...store.keys()].find(key => key.startsWith("checkpoint:"));
  const saved = JSON.parse(store.get(savedKey));
  const expiration = await submit(saved.path[saved.index], "submit", async () => {
    t.mock.method(Date, "now", () => saved.expiresAt);
    return { status: "Accepted" };
  });
  assert.equal(expiration.status, 409);
  assert.equal((await expiration.json()).checkpoint.expired, true);
  assert.equal(JSON.parse(store.get(savedKey)).index, saved.index);
  assert.equal((await submit(saved.path[saved.index], "run", () => assert.fail("Expired run"))).status, 409);
  const restarted = await restart();
  assert.ok(restarted.headers.get("set-cookie"));
  assert.equal((await restarted.json()).level, 1);
});

test("isolates guest and account exams and records distinct submitted tasks across authentication methods", async t => {
  const store = mockServices(t);
  const base = "https://trainer.example";
  const request = (path, token, options = {}) => new Request(base + path, {
    ...options,
    headers: { ...options.headers, ...(token && { Authorization: "Bearer " + token }) },
  });
  const guest = await checkpoint(request("/api/checkpoint"));
  const cookie = guest.headers.get("set-cookie").split(";")[0];
  const github = "github-user";
  const email = "email-user";
  assert.equal((await profile(request("/api/profile"))).status, 401);
  assert.equal((await profile(request("/api/profile", "bad-token"))).status, 401);
  assert.deepEqual((await (await profile(request("/api/profile", github))).json()).history, []);
  const start = await checkpoint(request("/api/checkpoint", github, { headers: { Cookie: cookie } }));
  assert.equal(start.headers.get("set-cookie"), null);
  const first = await start.json();
  assert.ok(first.examId);
  const data = async token => (await profile(request("/api/profile", token))).json();
  const submit = async (current, status, mode = "submit", token = github) => attempt(request("/run", token, {
    method: "POST",
    body: JSON.stringify({ examId: current.examId, problemId: current.problemId, code: "fixture", mode }),
  }), async () => ({ status }));

  assert.equal((await submit({ ...first, examId: "stale" }, "Accepted")).status, 409);
  await submit(first, "Accepted", "run");
  await submit(first, "Go runner unavailable");
  assert.equal((await data(github)).attempted, 0);
  await submit(first, "Wrong Answer");
  await submit(first, "Compilation Error");
  assert.equal((await data(github)).attempted, 1);

  const next = (await (await submit(first, "Accepted", "submit", email)).json()).checkpoint;
  assert.equal(next.level, 2);
  await submit(next, "Wrong Answer");
  const stats = await data(email);
  assert.equal(stats.bestLevel, 2);
  assert.equal(stats.attempted, 2);
  assert.equal(stats.solved, 1);
  assert.equal(stats.topics.length, 2);
  assert.deepEqual(stats.history[0].tasks, [
    { id: first.problemId, solved: true }, { id: next.problemId, solved: false },
  ]);
  assert.equal((await data("second-user")).attempted, 0);
  assert.equal((await (await checkpoint(request("/api/checkpoint", null, { headers: { Cookie: cookie } }))).json()).level, 1);

  const accountKey = [...store.keys()].find(key => key.startsWith("checkpoint:account-"));
  const old = JSON.parse(store.get(accountKey));
  t.mock.method(Date, "now", () => old.expiresAt);
  const restart = await checkpoint(request("/api/checkpoint", email, { method: "POST" }), true);
  assert.equal(restart.status, 200);
  assert.notEqual((await restart.json()).examId, first.examId);
  const history = (await data(github)).history;
  assert.deepEqual(history.map(row => row.status), ["in-progress", "expired"]);
  assert.equal(history[1].solved, 1);
  assert.equal(history[1].attempted, 2);
});

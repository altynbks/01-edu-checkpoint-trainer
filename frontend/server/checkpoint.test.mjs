import assert from "node:assert/strict";
import test from "node:test";
import { attempt, checkpoint } from "./checkpoint.mjs";

test("persists progress and rejects duplicate and out-of-order attempts", async t => {
  const store = new Map();
  process.env.UPSTASH_REDIS_REST_URL = "https://storage.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "fixture";
  t.after(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });
  t.mock.method(globalThis, "fetch", async (_url, { body }) => {
    const [name, key, value, ...options] = JSON.parse(body);
    let result;
    if (name === "GET") result = store.get(key) ?? null;
    if (name === "SET") {
      result = options.includes("NX") && store.has(key) ? null : "OK";
      if (result) store.set(key, value);
    }
    if (name === "EVAL") {
      const [lock, ...args] = options;
      const [session, token, previous, next] = value === 2 ? args : [null, ...args];
      result = 0;
      if (store.get(lock) === token) {
        if (!session) result = Number(store.delete(lock));
        else if (store.get(session) === previous) {
          store.set(session, next);
          result = 1;
        }
      }
    }
    return Response.json({ result });
  });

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

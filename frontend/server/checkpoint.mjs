import { randomBytes, randomInt } from "node:crypto";
import { catalog } from "./catalog.mjs";
import { redis } from "./redis.mjs";
import { leaderboardScores } from "./leaderboard.mjs";
import { accountID, AccountError } from "./account.mjs";
import { examRecord, gradingVerdicts, summarizeExams } from "./profile.mjs";

const groups = [[1, 5], [6, 12], [13, 21], [22, 32], [33, 44], [45, 48], [49, 52], [53, 56], [57, 58], [59, 60]];
const sessionAge = 365 * 24 * 60 * 60;
const examDuration = 2 * 60 * 60 * 1000;
const sessionCookie = "checkpoint_session";
const releaseLock = "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0";
const advanceCheckpoint = `
  if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
  if redis.call('GET', KEYS[2]) ~= ARGV[2] then return 0 end
  redis.call('SET', KEYS[2], ARGV[3], 'KEEPTTL')
  if KEYS[3] then redis.call('ZADD', KEYS[3], 'XX', 'GT', ARGV[5], ARGV[4]) end
  return 1
`;

const replaceExam = `
  if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
  redis.call('SET', KEYS[1], ARGV[2])
  return 1
`;

function sessionID(request) {
  return request.headers.get("cookie")?.match(/(?:^|;\s*)checkpoint_session=([a-f0-9]{48})(?=;|$)/)?.[1];
}

function position(state) {
  const exam = state.examId ? { examId: state.examId } : {};
  if (state.index === groups.length) return { ...exam, level: groups.length, completed: true };
  const problemId = state.path[state.index];
  const current = { ...exam, level: state.index + 1, problemId, completed: false, rules: catalog[problemId - 1].Rules };
  if (state.expiresAt) {
    const serverNow = Date.now();
    return { ...current, expiresAt: state.expiresAt, serverNow, expired: serverNow >= state.expiresAt };
  }
  return current;
}

function reply(payload, status = 200, headers = {}) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function newExam() {
  const startedAt = Date.now();
  return {
    index: 0,
    path: groups.map(([first, last]) => randomInt(first, last + 1)),
    startedAt,
    expiresAt: startedAt + examDuration,
  };
}

const accountKey = id => "checkpoint:account-" + id;

async function accountCheckpoint(id, restart) {
  const key = accountKey(id);
  const stored = await redis("GET", key);
  const current = stored && JSON.parse(stored);
  if (current) {
    const view = position(current);
    if (!restart) return reply(view);
    if (!view.expired && !view.completed) return reply(view, 409);
  }

  const next = { ...newExam(), examId: randomBytes(24).toString("hex") };
  if (current) next.history = [examRecord(current), ...(current.history ?? [])];
  const value = JSON.stringify(next);
  const saved = stored
    ? await redis("EVAL", replaceExam, 1, key, stored, value) === 1
    : await redis("SET", key, value, "NX") === "OK";
  if (saved) return reply(position(next));
  const winner = JSON.parse(await redis("GET", key));
  return reply(position(winner), restart ? 409 : 200);
}

export async function profile(request) {
  try {
    const id = await accountID(request);
    if (!id) return reply({ status: "Sign in to view your profile" }, 401);
    const stored = await redis("GET", accountKey(id));
    const current = stored && JSON.parse(stored);
    return reply(summarizeExams(current ? [examRecord(current), ...(current.history ?? [])] : []));
  } catch (error) {
    if (error instanceof AccountError) return reply({ status: error.message }, error.status);
    console.error(error.message);
    return reply({ status: "Could not load your profile" }, 503);
  }
}

export async function checkpoint(request, restart = false) {
  try {
    const account = await accountID(request);
    if (account) return await accountCheckpoint(account, restart);
    const id = sessionID(request);
    const stored = id ? await redis("GET", `checkpoint:${id}`) : null;
    if (stored) {
      const current = position(JSON.parse(stored));
      if (!restart) return reply(current);
      if (!current.expired && !current.completed) return reply(current, 409);
    }

    const newID = randomBytes(24).toString("hex");
    const state = newExam();
    await redis("SET", `checkpoint:${newID}`, JSON.stringify(state), "EX", sessionAge);
    return reply(position(state), 200, {
      "Set-Cookie": `${sessionCookie}=${newID}; Path=/; Max-Age=${sessionAge}; HttpOnly; Secure; SameSite=Strict`,
    });
  } catch (error) {
    if (error instanceof AccountError) return reply({ status: error.message }, error.status);
    console.error(error.message);
    return reply({ status: "Could not load your checkpoint" }, 503);
  }
}

async function readAttempt(request) {
  if (!request.body) throw new Error("Missing request body");
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > 128 * 1024) throw new Error("Request body is too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function attempt(request, judge) {
  let submission;
  try {
    submission = await readAttempt(request);
  } catch {
    return reply({ status: "Invalid submission" }, 400);
  }
  if (!Number.isInteger(submission?.problemId) || typeof submission.code !== "string" ||
    !["run", "submit"].includes(submission.mode)) return reply({ status: "Invalid submission" }, 400);

  const token = randomBytes(24).toString("hex");
  let lock;
  let locked = false;
  try {
    const account = await accountID(request);
    const id = account ? "account-" + account : sessionID(request);
    if (!id) return reply({ status: "Reload to resume your checkpoint" }, 409);
    const key = "checkpoint:" + id;
    lock = "checkpoint:active:" + id;
    locked = await redis("SET", lock, token, "NX", "EX", 150) === "OK";
    if (!locked) return reply({ status: "A run is already in progress" }, 409);
    const stored = await redis("GET", key);
    if (!stored) return reply({ status: "Reload to resume your checkpoint" }, 409);
    const state = JSON.parse(stored);
    const current = position(state);
    if (current.expired) return reply({ status: "Time expired", checkpoint: current }, 409);
    if (current.completed || current.problemId !== submission.problemId ||
      (account && submission.examId !== current.examId)) {
      return reply({ status: "Checkpoint changed", checkpoint: current }, 409);
    }

    const result = await judge(submission);
    const afterJudge = position(state);
    if (afterJudge.expired) return reply({ status: "Time expired", checkpoint: afterJudge }, 409);
    const accepted = submission.mode === "submit" && result.status === "Accepted";
    const attempted = state.attempted ?? [];
    const newAttempt = account && submission.mode === "submit" && gradingVerdicts.has(result.status) &&
      !attempted.includes(submission.problemId);
    if (accepted || newAttempt) {
      const next = { ...state, index: state.index + Number(accepted) };
      if (newAttempt) next.attempted = [...attempted, submission.problemId];
      if (accepted && account && next.index === next.path.length) next.completedAt = Date.now();
      const stateKeys = [lock, key];
      const leaderboardUpdate = accepted && account ? [account, next.index] : [];
      if (leaderboardUpdate.length) stateKeys.push(leaderboardScores);
      const saved = await redis("EVAL", advanceCheckpoint, stateKeys.length, ...stateKeys,
        token, stored, JSON.stringify(next), ...leaderboardUpdate);
      if (saved !== 1) return reply({ status: "Could not save your checkpoint. Reload and try again." }, 409);
      return reply({ ...result, checkpoint: position(next) });
    }
    return reply({ ...result, checkpoint: afterJudge });
  } catch (error) {
    if (error instanceof AccountError) return reply({ status: error.message }, error.status);
    console.error(error.message);
    return reply({ status: "The checkpoint service is temporarily unavailable" }, 503);
  } finally {
    if (locked) await redis("EVAL", releaseLock, 1, lock, token).catch(() => {});
  }
}

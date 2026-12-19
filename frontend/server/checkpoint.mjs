import { randomBytes, randomInt } from "node:crypto";

const groups = [[1, 5], [6, 12], [13, 21], [22, 32], [33, 44], [45, 48], [49, 52], [53, 56], [57, 58], [59, 60]];
const sessionAge = 365 * 24 * 60 * 60;
const examDuration = 2 * 60 * 60 * 1000;
const sessionCookie = "checkpoint_session";
const releaseLock = "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0";
const advanceCheckpoint = `
  if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
  if redis.call('GET', KEYS[2]) ~= ARGV[2] then return 0 end
  redis.call('SET', KEYS[2], ARGV[3], 'KEEPTTL')
  return 1
`;

async function redis(...command) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Checkpoint storage is not configured");

  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Checkpoint storage request failed");
  const { result, error } = await response.json();
  if (error) throw new Error("Checkpoint storage rejected the command");
  return result;
}

function sessionID(request) {
  return request.headers.get("cookie")?.match(/(?:^|;\s*)checkpoint_session=([a-f0-9]{48})(?=;|$)/)?.[1];
}

function position(state) {
  if (state.index === groups.length) return { level: groups.length, completed: true };
  const current = { level: state.index + 1, problemId: state.path[state.index], completed: false };
  if (state.expiresAt) {
    const serverNow = Date.now();
    return { ...current, expiresAt: state.expiresAt, serverNow, expired: serverNow >= state.expiresAt };
  }
  return current;
}

function reply(payload, status = 200, headers = {}) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function checkpoint(request, restart = false) {
  try {
    const id = sessionID(request);
    const stored = id ? await redis("GET", `checkpoint:${id}`) : null;
    if (stored) {
      const current = position(JSON.parse(stored));
      if (!restart) return reply(current);
      if (!current.expired && !current.completed) return reply(current, 409);
    }

    const newID = randomBytes(24).toString("hex");
    const state = {
      index: 0,
      path: groups.map(([first, last]) => randomInt(first, last + 1)),
      expiresAt: Date.now() + examDuration,
    };
    await redis("SET", `checkpoint:${newID}`, JSON.stringify(state), "EX", sessionAge);
    return reply(position(state), 200, {
      "Set-Cookie": `${sessionCookie}=${newID}; Path=/; Max-Age=${sessionAge}; HttpOnly; Secure; SameSite=Strict`,
    });
  } catch (error) {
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

  const id = sessionID(request);
  if (!id) return reply({ status: "Reload to resume your checkpoint" }, 409);
  const key = `checkpoint:${id}`;
  const lock = `checkpoint:active:${id}`;
  const token = randomBytes(24).toString("hex");
  let locked = false;
  try {
    locked = await redis("SET", lock, token, "NX", "EX", 150) === "OK";
    if (!locked) return reply({ status: "A run is already in progress" }, 409);
    const stored = await redis("GET", key);
    if (!stored) return reply({ status: "Reload to resume your checkpoint" }, 409);
    const state = JSON.parse(stored);
    const current = position(state);
    if (current.expired) return reply({ status: "Time expired", checkpoint: current }, 409);
    if (current.completed || current.problemId !== submission.problemId) {
      return reply({ status: "Checkpoint changed", checkpoint: current }, 409);
    }

    const result = await judge(submission);
    const afterJudge = position(state);
    if (afterJudge.expired) return reply({ status: "Time expired", checkpoint: afterJudge }, 409);
    if (submission.mode === "submit" && result.status === "Accepted") {
      const next = { ...state, index: state.index + 1 };
      const saved = await redis("EVAL", advanceCheckpoint, 2, lock, key, token, stored, JSON.stringify(next));
      if (saved !== 1) return reply({ status: "Could not save your checkpoint. Reload and try again." }, 409);
      return reply({ ...result, checkpoint: position(next) });
    }
    return reply({ ...result, checkpoint: afterJudge });
  } catch (error) {
    console.error(error.message);
    return reply({ status: "The checkpoint service is temporarily unavailable" }, 503);
  } finally {
    if (locked) await redis("EVAL", releaseLock, 1, lock, token).catch(() => {});
  }
}

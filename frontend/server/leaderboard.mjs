import { accountID, AccountError } from "./account.mjs";
import { redis } from "./redis.mjs";

export const leaderboardScores = "checkpoint:leaderboard:scores";
const leaderboardNames = "checkpoint:leaderboard:names";
const leaderboardOwners = "checkpoint:leaderboard:owners";
const publicLimit = 50;

const boardScript = `
  local values = redis.call('ZREVRANGEBYSCORE', KEYS[1], '+inf', 1, 'WITHSCORES', 'LIMIT', 0, ARGV[1])
  local rows = {}
  for i = 1, #values, 2 do
    local entry = cjson.decode(redis.call('HGET', KEYS[2], values[i]))
    rows[#rows + 1] = { entry.nickname, tonumber(values[i+1]) }
  end
  return rows
`;

const participationScript = `
  local id, action = ARGV[1], ARGV[2]
  local old = redis.call('HGET', KEYS[2], id)
  if action == 'get' then
    return old
  end
  if action == 'delete' then
    if old then redis.call('HDEL', KEYS[3], cjson.decode(old).folded) end
    redis.call('HDEL', KEYS[2], id)
    redis.call('ZREM', KEYS[1], id)
    return 1
  end

  local entry = cjson.decode(ARGV[3])
  local owner = redis.call('HGET', KEYS[3], entry.folded)
  if owner and owner ~= id then return 0 end

  local solved = 0
  local saved = redis.call('GET', KEYS[4])
  if saved then
    local exam = cjson.decode(saved)
    solved = exam.index
    for _, previous in ipairs(exam.history or {}) do
      if type(previous.solved) == 'table' then solved = math.max(solved, #previous.solved) end
    end
  end

  if old then redis.call('HDEL', KEYS[3], cjson.decode(old).folded) end
  redis.call('HSET', KEYS[3], entry.folded, id)
  redis.call('HSET', KEYS[2], id, ARGV[3])
  redis.call('ZADD', KEYS[1], 'GT', solved, id)
  return 1
`;

function reply(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function readNickname(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
    const { nickname } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (typeof nickname !== "string") return null;
    const trimmed = nickname.trim();
    return /^[\p{L}\p{N}_-]{3,20}$/u.test(trimmed) ? trimmed : null;
  } catch {
    return null;
  }
}

export async function leaderboard(request) {
  const method = request.method;
  try {
    if (method === "GET" && !new URL(request.url).searchParams.has("settings")) {
      const rows = await redis("EVAL", boardScript, 2, leaderboardScores, leaderboardNames, publicLimit);
      let rank = 0;
      return reply({ entries: rows.map(([nickname, solved], i) => {
        if (rows[i - 1]?.[1] !== solved) rank = i + 1;
        return { nickname, solved, rank };
      }) });
    }

    const id = await accountID(request);
    if (!id) return reply({ status: "Sign in to manage leaderboard participation" }, 401);
    const keys = [leaderboardScores, leaderboardNames, leaderboardOwners, "checkpoint:account-" + id];
    if (method === "GET") {
      const entry = await redis("EVAL", participationScript, keys.length, ...keys, id, "get");
      return reply({ nickname: entry ? JSON.parse(entry).nickname : null });
    }
    if (method === "DELETE") {
      await redis("EVAL", participationScript, keys.length, ...keys, id, "delete");
      return reply({ nickname: null });
    }
    if (method === "PUT") {
      const nickname = await readNickname(request);
      if (!nickname) return reply({ status: "Use 3–20 letters, numbers, hyphens or underscores." }, 400);
      const entry = JSON.stringify({ nickname, folded: nickname.toLowerCase() });
      const saved = await redis("EVAL", participationScript, keys.length, ...keys, id, "put", entry);
      return saved === 1 ? reply({ nickname }) : reply({ status: "This nickname is already taken." }, 409);
    }
    return reply({ status: "Method not allowed" }, 405);
  } catch (error) {
    if (error instanceof AccountError) return reply({ status: error.message, statusCode: error.status }, error.status);
    console.error(error.message);
    return reply({ status: "The leaderboard is temporarily unavailable." }, 503);
  }
}

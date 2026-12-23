import { PNG } from "pngjs";
import { inflateSync } from "node:zlib";
import { accountID, AccountError } from "./account.mjs";
import { redis } from "./redis.mjs";

const avatarKey = id => "checkpoint:avatar:" + id;
const cleanupScript = `
  local id = ARGV[1]
  local entry = redis.call('HGET', KEYS[2], id)
  if entry then
    local folded = cjson.decode(entry).folded
    if redis.call('HGET', KEYS[3], folded) == id then redis.call('HDEL', KEYS[3], folded) end
  end
  redis.call('HDEL', KEYS[2], id)
  redis.call('ZREM', KEYS[1], id)
  redis.call('DEL', KEYS[4], KEYS[5])
  return 1
`;

function reply(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 400000) { await reader.cancel(); throw new Error("Body too large"); }
    chunks.push(Buffer.from(value));
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function normalizeAvatar(value) {
  if (typeof value !== "string" || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error("Invalid image");
  const bytes = Buffer.from(value.slice(22), "base64");
  if (bytes.length < 33 || !bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
      bytes.toString("ascii", 12, 16) !== "IHDR" || bytes.readUInt32BE(16) !== 256 || bytes.readUInt32BE(20) !== 256 ||
      bytes[24] !== 8 || ![2, 6].includes(bytes[25]) || bytes[28] !== 0) throw new Error("Invalid image");
  const parts = [];
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    if (length > bytes.length - offset - 12) throw new Error("Invalid image");
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    if (type === "IDAT") parts.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
    if (type === "IEND") break;
  }
  const expected = 256 * (1 + 256 * (bytes[25] === 6 ? 4 : 3));
  if (offset !== bytes.length || !parts.length || inflateSync(Buffer.concat(parts), { maxOutputLength: expected }).length !== expected) {
    throw new Error("Invalid image");
  }
  const image = PNG.sync.read(bytes, { checkCRC: true });
  return "data:image/png;base64," + PNG.sync.write(image).toString("base64");
}

export async function accountSettings(request) {
  try {
    const id = await accountID(request);
    if (!id) return reply({ status: "Sign in to manage your account" }, 401);
    if (request.method === "GET") return reply({ avatar: await redis("GET", avatarKey(id)) });
    let body;
    try { body = await readBody(request); }
    catch { return reply({ status: "Invalid request" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ status: "Invalid request" }, 400);
    if (request.method === "PUT") {
      if (body.avatar === null) {
        await redis("DEL", avatarKey(id));
        return reply({ avatar: null });
      }
      let avatar;
      try { avatar = normalizeAvatar(body.avatar); }
      catch { return reply({ status: "Use a valid 256 × 256 PNG image" }, 400); }
      await redis("SET", avatarKey(id), avatar);
      return reply({ avatar });
    }
    if (request.method === "DELETE") {
      if (body.confirm !== "DELETE") return reply({ status: "Confirmation required" }, 400);
      await redis("PING");
      const response = await fetch(new URL("/rest/v1/rpc/delete_checkpoint_account", process.env.SUPABASE_URL), {
        method: "POST",
        headers: { Authorization: request.headers.get("Authorization"), apikey: process.env.SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json" },
        body: "{}", redirect: "error", signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return reply({ status: "Could not delete the account. Sign in again and retry." }, 503);
      let cleaned = false;
      for (let attempt = 0; attempt < 3 && !cleaned; attempt++) {
        try {
          await redis("EVAL", cleanupScript, 5, "checkpoint:leaderboard:scores", "checkpoint:leaderboard:names",
            "checkpoint:leaderboard:owners", "checkpoint:account-" + id, avatarKey(id), id);
          cleaned = true;
        } catch { /* Retry storage cleanup after deleting the auth user. */ }
      }
      if (!cleaned) console.error("Account deleted but checkpoint storage cleanup failed");
      return reply({ deleted: true, cleanupPending: !cleaned });
    }
    return reply({ status: "Method not allowed" }, 405);
  } catch (error) {
    if (error instanceof AccountError) return reply({ status: error.message }, error.status);
    return reply({ status: "Account settings are temporarily unavailable" }, 503);
  }
}

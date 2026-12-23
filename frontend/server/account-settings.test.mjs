import assert from "node:assert/strict";
import test from "node:test";
import { PNG } from "pngjs";
import { accountSettings, normalizeAvatar } from "./account-settings.mjs";

const id = "12345678-1234-1234-1234-123456789abc";
function request(method, body, token = "valid") {
  return new Request("https://app.example/api/account-settings", {
    method, headers: token ? { Authorization: "Bearer " + token, "Content-Type": "application/json" } : {},
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
function photo() {
  const png = new PNG({ width: 256, height: 256 });
  png.data.fill(200);
  return "data:image/png;base64," + PNG.sync.write(png).toString("base64");
}

test("normalizes a square PNG and rejects invalid images", () => {
  assert.ok(normalizeAvatar(photo()).startsWith("data:image/png;base64,"));
  assert.throws(() => normalizeAvatar("data:image/png;base64,AAAA"));
  assert.throws(() => normalizeAvatar("data:image/svg+xml;base64,AAAA"));
  const small = new PNG({ width: 1, height: 1 });
  assert.throws(() => normalizeAvatar("data:image/png;base64," + PNG.sync.write(small).toString("base64")));
});

test("settings require a verified account and deletion cleans only that account", async t => {
  const original = { ...process.env };
  process.env.SUPABASE_URL = "https://auth.example";
  process.env.SUPABASE_PUBLISHABLE_KEY = "public";
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "fixture";
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key]; Object.assign(process.env, original); });
  const commands = [];
  let rpc = 0;
  t.mock.method(globalThis, "fetch", async (url, options = {}) => {
    const address = String(url);
    if (address.endsWith("/auth/v1/user")) return Response.json({ id });
    if (address.endsWith("/rest/v1/rpc/delete_checkpoint_account")) { rpc++; return new Response(null, { status: 204 }); }
    const command = JSON.parse(options.body);
    commands.push(command);
    return Response.json({ result: command[0] === "GET" ? null : 1 });
  });
  assert.equal((await accountSettings(request("GET", undefined, ""))).status, 401);
  assert.deepEqual(await (await accountSettings(request("GET"))).json(), { avatar: null });
  assert.equal((await accountSettings(request("PUT", { avatar: "invalid" }))).status, 400);
  assert.equal((await accountSettings(request("PUT", { avatar: photo() }))).status, 200);
  assert.equal(commands.at(-1)[1], "checkpoint:avatar:" + id);
  assert.equal((await accountSettings(request("DELETE", { confirm: "no" }))).status, 400);
  assert.equal(rpc, 0);
  assert.deepEqual(await (await accountSettings(request("DELETE", { confirm: "DELETE" }))).json(), { deleted: true, cleanupPending: false });
  assert.equal(rpc, 1);
  assert.equal(commands.at(-1).at(-1), id);
});

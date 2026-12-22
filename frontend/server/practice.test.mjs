import test from "node:test";
import assert from "node:assert/strict";
import { practice } from "./practice.mjs";

function request(data) {
  return new Request("https://trainer.example/api/practice", {
    method: "POST", body: JSON.stringify(data),
  });
}

test("practice accepts any catalog task and never requires an exam", async () => {
  let received;
  const response = await practice(request({ problemId: 60, code: "package main", mode: "submit" }), async data => {
    received = data;
    return { status: "Accepted" };
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "Accepted" });
  assert.deepEqual(received, { problemId: 60, code: "package main", mode: "submit" });
  assert.equal(response.headers.get("set-cookie"), null);
});

test("practice rejects invalid submissions before running code", async () => {
  for (const data of [
    { problemId: 0, code: "", mode: "submit" },
    { problemId: 61, code: "", mode: "submit" },
    { problemId: 1.5, code: "", mode: "submit" },
    { problemId: 1, code: null, mode: "submit" },
    { problemId: 1, code: "", mode: "other" },
    { problemId: 1, code: "x".repeat(140000), mode: "run" },
  ]) {
    const response = await practice(request(data), () => { throw new Error("unexpected judge"); });
    assert.equal(response.status, 400);
  }
});

test("practice reports runner failures without changing exam state", async () => {
  const response = await practice(request({ problemId: 1, code: "", mode: "run" }), async () => { throw new Error(); });
  assert.equal(response.status, 503);
});

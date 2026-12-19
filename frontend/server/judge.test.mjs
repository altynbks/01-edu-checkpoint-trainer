import assert from "node:assert/strict";
import test from "node:test";
import { judge } from "./judge.mjs";

test("grades the original tests outside a disposable sandbox", async t => {
  const previous = process.env.CHECKPOINT_GO_SNAPSHOT_ID;
  process.env.CHECKPOINT_GO_SNAPSHOT_ID = "snapshot-fixture";
  t.after(() => {
    if (previous === undefined) delete process.env.CHECKPOINT_GO_SNAPSHOT_ID;
    else process.env.CHECKPOINT_GO_SNAPSHOT_ID = previous;
  });

  async function check(problemId, mode, output) {
    let stopped = false;
    let files;
    const pending = [...output];
    const result = await judge({ problemId, code: "fixture", mode }, async options => {
      assert.equal(options.networkPolicy, "deny-all");
      assert.equal(options.persistent, false);
      return {
        writeFiles(entries) { files = entries; },
        async runCommand({ cmd, args, sudo, detached }) {
          assert.equal(detached, true);
          const isSolution = args.includes("/opt/checkpoint/solution") && cmd !== "install";
          if (isSolution) assert.equal(sudo, true);
          return {
            async *logs() {
              if (isSolution) yield { stream: "stdout", data: pending.shift() };
            },
            async wait() { return { exitCode: 0 }; },
          };
        },
        async stop() { stopped = true; },
      };
    });
    assert.equal(stopped, true);
    assert.equal(pending.length, 0);
    return { result, files };
  }

  assert.equal((await check(1, "submit", ["1"])).result.status, "Accepted");
  assert.equal((await check(1, "submit", ["b"])).result.status, "Wrong Answer");
  assert.deepEqual((await check(1, "run", ["anything"])).result, { status: "Run Finished", output: "anything" });
  const functionTask = await check(6, "submit", ["true"]);
  assert.equal(functionTask.result.status, "Wrong Answer");
  assert.ok(functionTask.files.some(file => file.path === "piscine/solution.go"));
});

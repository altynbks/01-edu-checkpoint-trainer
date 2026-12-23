import assert from "node:assert/strict";
import test from "node:test";
import { judge } from "./judge.mjs";

test("Submit applies restrictions, grades exact bytes and keeps hidden diagnostics on the server", async t => {
  const previous = process.env.CHECKPOINT_GO_SNAPSHOT_ID;
  process.env.CHECKPOINT_GO_SNAPSHOT_ID = "snapshot-fixture";
  t.after(() => {
    if (previous === undefined) delete process.env.CHECKPOINT_GO_SNAPSHOT_ID;
    else process.env.CHECKPOINT_GO_SNAPSHOT_ID = previous;
  });

  async function check(problemId, mode, outputs, { checkExit = 0, buildError } = {}) {
    let stopped = false;
    let files;
    let rules;
    const pending = [...outputs];
    const result = await judge({ problemId, code: "fixture", mode }, async options => {
      assert.equal(options.networkPolicy, "deny-all");
      assert.equal(options.persistent, false);
      return {
        writeFiles(entries) { files = entries; },
        async runCommand({ cmd, args, sudo, detached }) {
          assert.equal(detached, true);
          let exitCode = 0;
          let data;
          if (args[0] === "check") {
            rules = args.slice(2);
            exitCode = checkExit;
            if (exitCode) data = "main.go:2:1: Use of fmt.Println is not allowed";
          } else if (args[0] === "build" && buildError) {
            exitCode = 1;
            data = buildError;
          } else if (cmd === "runuser") {
            assert.equal(sudo, true);
            assert.ok(pending.length);
            const output = pending.shift();
            data = JSON.stringify(typeof output === "string" ? { Status: "", Stdout: Buffer.from(output).toString("base64") } : output);
          }
          return {
            async *logs() {
              if (data) yield { stream: exitCode ? "stderr" : "stdout", data };
            },
            async wait() { return { exitCode }; },
          };
        },
        async stop() { stopped = true; },
      };
    });
    assert.equal(stopped, true);
    assert.equal(pending.length, 0);
    return { result, files, rules };
  }

  const accepted = await check(1, "submit", ["1", "1"]);
  assert.equal(accepted.result.status, "Accepted");
  assert.deepEqual(accepted.rules, ["main", "--allow-builtin", "github.com/01-edu/z01.PrintRune"]);
  for (const wrong of ["1\n", "1 ", " 1", "1\r", "b"]) {
    assert.deepEqual((await check(1, "submit", [wrong])).result, { status: "Wrong Answer" });
  }

  const preview = await check(1, "run", ["anything \n"]);
  assert.deepEqual(preview.result, { status: "Run Finished", output: "anything \n" });
  assert.deepEqual(preview.rules, ["run"]);

  const hidden = await check(6, "submit", ["false\n", "true\n", "true\n", "false\n", "true\n", "true\n"]);
  assert.deepEqual(hidden.result, { status: "Wrong Answer" });
  assert.deepEqual(hidden.rules, ["piscine"]);
  assert.ok(hidden.files.some(file => file.path === "piscine/solution.go"));

  const badSignature = await check(6, "submit", [], { buildError: './main.go:5: cannot use "private input"' });
  assert.equal(badSignature.result.output, "Check the required function name and signature.");
  assert.equal((await check(1, "submit", [], { checkExit: 3 })).result.status, "Restricted Code");

  for (const status of ["Time Limit Exceeded", "Memory Limit Exceeded", "Output Limit Exceeded", "Runtime Error"]) {
    assert.deepEqual((await check(1, "submit", [{ Status: status, Stderr: "secret" }])).result, { status });
  }
});

import { createRequire } from "node:module";
import { Sandbox } from "@vercel/sandbox";

const catalog = createRequire(import.meta.url)("./catalog.json");
const go = "/opt/checkpoint/go/bin/go";
const env = { CGO_ENABLED: "0", GOPROXY: "off", GOSUMDB: "off", GOTOOLCHAIN: "local" };
const outputLimit = 16 * 1024;

async function command(sandbox, cmd, args, signal, sudo = false) {
  const process = await sandbox.runCommand({ cmd, args, env, signal, sudo, detached: true });
  const streams = { stdout: [], stderr: [] };
  let size = 0;
  for await (const { stream, data } of process.logs({ signal })) {
    size += Buffer.byteLength(data);
    if (size > outputLimit) return { truncated: true };
    streams[stream].push(data);
  }
  const result = await process.wait({ signal });
  return { exitCode: result.exitCode, stdout: streams.stdout.join(""), stderr: streams.stderr.join("") };
}

function functionHarness(problem) {
  const cases = problem.Tests.map(({ Call }, i) => {
    const call = Call.replace(problem.Function, `piscine.${problem.Function}`);
    return `case "${i}": ${problem.IsVoid ? call : `fmt.Println(${call})`}`;
  });
  const fmt = problem.IsVoid ? "" : 'import "fmt"';
  return `package main
import "os"
import "sandbox/piscine"
${fmt}
func main() {
  switch os.Args[1] {
    ${cases.join("\n    ")}
  }
}
`;
}

export async function judge({ problemId, code, mode }, createSandbox = options => Sandbox.create(options)) {
  const snapshotId = process.env.CHECKPOINT_GO_SNAPSHOT_ID;
  if (!snapshotId) return { status: "Go runner unavailable", output: "The Vercel Go sandbox is not configured." };

  const problem = catalog[problemId - 1];
  const standalone = mode === "run" || problem.Function === "main";
  const solution = standalone ? "main.go" : "piscine/solution.go";
  const signal = AbortSignal.timeout(95_000);
  let sandbox;
  try {
    sandbox = await createSandbox({
      source: { type: "snapshot", snapshotId },
      networkPolicy: "deny-all",
      persistent: false,
      resources: { vcpus: 1 },
      timeout: 100_000,
      signal,
    });
    const files = {
      "go.mod": "module sandbox\n\ngo 1.25\n\nrequire github.com/01-edu/z01 v0.0.0\nreplace github.com/01-edu/z01 => ./z01\n",
      "z01/go.mod": "module github.com/01-edu/z01\n\ngo 1.25\n",
      "z01/z01.go": 'package z01\nimport "fmt"\nfunc PrintRune(r rune) { fmt.Printf("%c", r) }\n',
      [solution]: code,
    };
    if (!standalone) files["main.go"] = functionHarness(problem);
    await sandbox.writeFiles(Object.entries(files).map(([path, content]) => ({ path, content: Buffer.from(content) })), { signal });

    const check = await command(sandbox, "/opt/checkpoint/check-source", [solution, mode === "submit" ? (standalone ? "main" : "piscine") : ""], signal);
    if (check.truncated) return { status: "Output Limit Exceeded" };
    if (check.exitCode !== 0) return { status: "Compilation Error", output: check.stderr || check.stdout };

    const build = await command(sandbox, go, ["build", "-mod=readonly", "-o", "./solution", "."], signal);
    if (build.truncated) return { status: "Output Limit Exceeded" };
    if (build.exitCode !== 0) return { status: "Compilation Error", output: build.stderr || build.stdout };
    const install = await command(sandbox, "install", ["-m", "555", "./solution", "/opt/checkpoint/solution"], signal, true);
    if (install.exitCode !== 0) throw new Error("Could not prepare the compiled solution");

    const tests = mode === "run" ? [{ Call: "" }] : problem.Tests;
    for (const [index, test] of tests.entries()) {
      const args = standalone ? (test.Call.match(/"[^"]*"|[^ "]+/g) || []).map(arg => arg.replace(/^"|"$/g, "")) : [String(index)];
      const argsForRun = ["-u", "checkpoint-runner", "--", "timeout", "-k", "1s", "3s", "/opt/checkpoint/solution", ...args];
      const commandArgs = standalone && mode === "submit"
        ? ["-c", 'exec runuser "$@" 2>&1', "run", ...argsForRun]
        : argsForRun;
      const ran = await command(sandbox, standalone && mode === "submit" ? "sh" : "runuser", commandArgs, signal, true);
      if (ran.truncated) return { status: "Output Limit Exceeded" };
      if (ran.exitCode === 124 || ran.exitCode === 137) return { status: "Time Limit Exceeded" };
      if (ran.exitCode !== 0) return { status: "Runtime Error", output: mode === "run" ? ran.stderr || ran.stdout : undefined };
      if (mode === "run") return { status: "Run Finished", output: ran.stdout };
      if (ran.stdout.trim() !== test.Expected.trim()) return { status: "Wrong Answer" };
    }
    return { status: "Accepted" };
  } catch (error) {
    if (signal.aborted) return { status: "Time Limit Exceeded" };
    console.error(error.message);
    return { status: "Go runner unavailable" };
  } finally {
    await sandbox?.stop({ signal: AbortSignal.timeout(5000) }).catch(() => {});
  }
}

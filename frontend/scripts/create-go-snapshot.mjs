import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Sandbox } from "@vercel/sandbox";

const releases = await fetch("https://go.dev/dl/?mode=json&include=all").then(response => response.json());
const release = releases.find(({ version, stable }) => stable && /^go1\.25\.\d+$/.test(version));
const archive = release?.files.find(file => file.os === "linux" && file.arch === "amd64" && file.kind === "archive");
if (!archive || !/^go1\.25\.\d+\.linux-amd64\.tar\.gz$/.test(archive.filename) ||
  !/^[a-f0-9]{64}$/.test(archive.sha256)) throw new Error("Could not identify a Go 1.25 release");

const sandbox = await Sandbox.create({ image: "vercel/sandbox/ubuntu:latest", persistent: false, resources: { vcpus: 1 }, timeout: 300_000 });
async function run(cmd, args, sudo = false) {
  const result = await sandbox.runCommand({ cmd, args, sudo });
  if (result.exitCode !== 0) throw new Error(`${cmd} failed: ${await result.stderr()}`);
}

try {
  const response = await fetch(`https://go.dev/dl/${archive.filename}`);
  if (!response.ok) throw new Error(`Go download failed: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== archive.sha256) throw new Error("Go checksum mismatch");
  await sandbox.writeFiles([{ path: "/tmp/go.tar.gz", content: bytes }]);
  await run("bash", ["-c", 'printf "%s  /tmp/go.tar.gz\n" "$1" | sha256sum --check --status', "verify", archive.sha256]);
  await run("mkdir", ["-p", "/opt/checkpoint"], true);
  await run("tar", ["-xzf", "/tmp/go.tar.gz", "-C", "/opt/checkpoint"], true);
  await run("rm", ["/tmp/go.tar.gz"]);
  const judgeFiles = ["cmd/checkpoint-judge/main.go", "judge/source.go", "judge/execute.go", "judge/execute_linux.go"];
  const sources = await Promise.all(judgeFiles.map(async path => ({
    path,
    content: await readFile(new URL(`../../backend/${path}`, import.meta.url)),
  })));
  await sandbox.writeFiles([...sources, { path: "go.mod", content: Buffer.from("module go-playground\n\ngo 1.25\n") }]);
  const go = "/opt/checkpoint/go/bin/go";
  await run("env", ["CGO_ENABLED=0", go, "build", "-o", "./checkpoint-judge", "./cmd/checkpoint-judge"]);
  await run("install", ["-m", "755", "./checkpoint-judge", "/opt/checkpoint/checkpoint-judge"], true);
  await run("rm", ["./checkpoint-judge", "go.mod", ...judgeFiles]);
  await run("rmdir", ["cmd/checkpoint-judge", "cmd", "judge"]);
  await run("useradd", ["--no-create-home", "--shell", "/usr/sbin/nologin", "checkpoint-runner"], true);
  await run("env", ["CGO_ENABLED=0", go, "install", "std"]);
  const snapshot = await sandbox.snapshot({ expiration: 0 });
  console.log(`CHECKPOINT_GO_SNAPSHOT_ID=${snapshot.snapshotId}`);
} finally {
  await sandbox.stop().catch(() => {});
}

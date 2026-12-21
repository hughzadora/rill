import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const hook = resolve(import.meta.dir, "../plugins/rill/hooks/await-agent-work.sh");
const manifest = JSON.parse(
  readFileSync(resolve(import.meta.dir, "../plugins/rill/hooks/hooks.json"), "utf8"),
);

function run(input: unknown, path = process.env.PATH ?? "") {
  return execFileSync("/bin/bash", [hook], {
    input: JSON.stringify(input),
    encoding: "utf8",
    env: { ...process.env, PATH: path },
  });
}

function payload(
  background_tasks: Array<{ type: string; status: string; description?: string }>,
  stop_hook_active = false,
) {
  return { hook_event_name: "Stop", stop_hook_active, background_tasks, session_crons: [] };
}

test("Rill installs only a bounded, fail-open Stop hook", () => {
  expect(Object.keys(manifest.hooks)).toEqual(["Stop"]);
  const command = manifest.hooks.Stop[0].hooks[0];
  expect(command.type).toBe("command");
  expect(command.timeout).toBeLessThanOrEqual(1);
  expect(command.onFailure).toBe("continue");
});

test("active delegated native work blocks stopping", () => {
  const output = run(payload([{ type: "subagent", status: "running" }]));
  expect(JSON.parse(output)).toEqual({
    decision: "block",
    reason:
      "Native delegated work is still active. Wait for that work to finish and integrate its result before ending this turn.",
  });
});

test("all native delegated task types are covered", () => {
  for (const type of ["workflow", "teammate", "cloud session", "MCP task"]) {
    expect(JSON.parse(run(payload([{ type, status: "running" }]))).decision).toBe("block");
  }
});

test("completed or terminal delegated work does not block", () => {
  for (const status of ["completed", "failed", "cancelled", "stopped"]) {
    expect(run(payload([{ type: "subagent", status }]))).toBe("");
  }
});

test("long-lived shell and monitor tasks do not block", () => {
  expect(run(payload([{ type: "shell", status: "running", description: "dev server" }]))).toBe("");
  expect(run(payload([{ type: "monitor", status: "running", description: "tail logs" }]))).toBe("");
});

test("Stop hook continuation flag prevents self-triggering loops", () => {
  expect(run(payload([{ type: "subagent", status: "running" }], true))).toBe("");
});

test("malformed input fails open", () => {
  const output = execFileSync("/bin/bash", [hook], {
    input: "{not-json",
    encoding: "utf8",
    env: process.env,
  });
  expect(output).toBe("");
});

test("missing optional jq parser fails open", () => {
  const emptyPath = mkdtempSync(join(tmpdir(), "rill-hook-path-"));
  try {
    expect(run(payload([{ type: "subagent", status: "running" }]), emptyPath)).toBe("");
  } finally {
    rmSync(emptyPath, { recursive: true, force: true });
  }
});

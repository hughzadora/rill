import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkRebuildGate, type RebuildEvidence } from "../src/index";

function fixture(run: (root: string, git: (...args: string[]) => string) => void) {
  const root = mkdtempSync(join(tmpdir(), "rill-rebuild-"));
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8" });
  try {
    git("init", "-q");
    git("config", "user.name", "Fixture");
    git("config", "user.email", "fixture@example.invalid");
    git("config", "commit.gpgsign", "false");
    git("config", "core.hooksPath", "/dev/null");
    run(root, git);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function snapshot(git: (...args: string[]) => string) {
  const files = Object.fromEntries(
    git("ls-tree", "-r", "--full-tree", "-z", "HEAD")
      .split("\0")
      .filter(Boolean)
      .map((line) => {
        const [metadata, name] = line.split("\t");
        return [name, metadata.split(" ")[2]];
      }),
  );
  return { commit: git("rev-parse", "HEAD").trim(), files };
}

function commit(git: (...args: string[]) => string, message: string) {
  git("add", "-A");
  git("commit", "-qm", message);
  return snapshot(git);
}

test("native Git rebuild inventory detects legacy residue and stale or incomplete evidence", () => {
  fixture((root, git) => {
    writeFileSync(join(root, "README.md"), "old portal");
    writeFileSync(join(root, "legacy.sh"), "legacy command");
    writeFileSync(join(root, "LICENSE"), "notice");
    const baseline = commit(git, "baseline");
    const scope = { kind: "whole-product" } as const;
    writeFileSync(join(root, "README.md"), "new product portal");
    rmSync(join(root, "legacy.sh"));
    writeFileSync(join(root, "native.sh"), "native command");
    const candidate = commit(git, "new structure");
    const report: RebuildEvidence = {
      baseline: baseline.commit,
      candidate: candidate.commit,
      artifacts: {
        "README.md": { action: "replace", rationale: "new portal", targets: ["README.md"] },
        "legacy.sh": { action: "replace", rationale: "native entry", targets: ["native.sh"] },
        LICENSE: { action: "retain", rationale: "required license notice" },
      },
    };
    const check = (evidence: unknown, current = candidate, retained = ["LICENSE"]) =>
      checkRebuildGate(evidence, baseline, current, scope, retained);
    expect(check(report).covered).toBe(3);
    const onlyRetained = Object.fromEntries(
      Object.keys(baseline.files).map((name) => [
        name,
        { action: "retain", rationale: "no change" },
      ]),
    );
    expect(() =>
      check(
        { ...report, candidate: baseline.commit, artifacts: onlyRetained },
        baseline,
        Object.keys(baseline.files),
      ),
    ).toThrow("No legacy artifact retired");
    expect(() => check(report, candidate, [])).toThrow("Unapproved");
    expect(() => check({ ...report, candidate: baseline.commit })).toThrow("Stale");
    expect(() => check({ ...report, artifacts: { LICENSE: report.artifacts.LICENSE } })).toThrow(
      "Missing baseline artifact",
    );
    const missing = structuredClone(report);
    missing.artifacts["legacy.sh"] = { action: "replace", rationale: "missing", targets: ["gone"] };
    expect(() => check(missing)).toThrow("Replacement missing");
    writeFileSync(join(root, "native.sh"), "legacy command");
    const unchanged = commit(git, "rename only");
    expect(() => check({ ...report, candidate: unchanged.commit }, unchanged)).toThrow(
      "Replacement is unchanged",
    );
    writeFileSync(join(root, "native.sh"), "native command");
    writeFileSync(join(root, "residue.sh"), "legacy command");
    const copied = commit(git, "hidden residue");
    expect(() => check({ ...report, candidate: copied.commit }, copied)).toThrow("Legacy blob");
    writeFileSync(join(root, "legacy.sh"), "legacy command");
    const residualPath = commit(git, "old command remains");
    const removed = structuredClone(report);
    removed.candidate = residualPath.commit;
    removed.artifacts["legacy.sh"] = { action: "remove", rationale: "retired" };
    expect(() => check(removed, residualPath)).toThrow("Retired path survives");
  });
});

test("subsystem rebuild does not remove unchanged out-of-scope artifacts", () => {
  fixture((root, git) => {
    writeFileSync(join(root, "old"), "duplicate shared content");
    writeFileSync(join(root, "unrelated"), "duplicate shared content");
    const baseline = commit(git, "baseline");
    rmSync(join(root, "old"));
    const candidate = commit(git, "remove old");
    expect(
      checkRebuildGate(
        {
          baseline: baseline.commit,
          candidate: candidate.commit,
          artifacts: { old: { action: "remove", rationale: "retired subsystem" } },
        },
        baseline,
        candidate,
        { kind: "subsystem", paths: ["old"] },
      ).covered,
    ).toBe(1);
  });
});

import { expect, test } from "bun:test";
import { JSON5 } from "bun";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { manifests, workspaces } from "../src/layout";

const CHECK = join(process.cwd(), "scripts/check-release-versions.ts");
const standard = workspaces.standard;
const host = manifests.host;
const codex = manifests.codexPlugin;
const files = ["package.json", "plugin.json", host, codex, manifests.marketplace, "bun.lock"];

type Versions = {
  claude?: string | null;
  codex?: string | null;
  standard?: string | null;
  lock?: string | null;
};

function fixture(versions: Versions = {}) {
  const root = mkdtempSync(join(tmpdir(), "rill-plugin-version-"));
  for (const file of files) {
    const destination = join(root, file);
    mkdirSync(join(destination, ".."), { recursive: true });
    writeFileSync(destination, readFileSync(file));
  }
  mkdirSync(join(root, standard, ".."), { recursive: true });
  execFileSync("cp", ["-a", standard, join(root, standard)]);
  const update = (file: string, version: string | null | undefined) => {
    const path = join(root, file);
    const manifest = JSON.parse(readFileSync(path, "utf8"));
    if (version === null) delete manifest.version;
    else if (version !== undefined) manifest.version = version;
    writeFileSync(path, JSON.stringify(manifest, null, 2));
  };
  update(host, Object.hasOwn(versions, "claude") ? versions.claude : "0.1.1");
  update(codex, Object.hasOwn(versions, "codex") ? versions.codex : "0.1.1");
  update(join(standard, "package.json"), versions.standard);

  const lockPath = join(root, "bun.lock");
  const lock = JSON5.parse(readFileSync(lockPath, "utf8")) as {
    workspaces: Record<string, Record<string, unknown>>;
  };
  if (versions.lock === null) delete lock.workspaces[standard]!.version;
  else if (versions.lock !== undefined) lock.workspaces[standard]!.version = versions.lock;
  writeFileSync(lockPath, JSON.stringify(lock, null, 2));

  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Release version test");
  git("config", "user.email", "release-version@example.invalid");
  git("add", ".");
  git("commit", "-qm", "baseline");
  git("tag", "v0.1.0");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  git("checkout", "-qb", "topic");
  return root;
}

function runCheck(root: string, mode = "--source") {
  return spawnSync(process.execPath, [CHECK, mode], { cwd: root, encoding: "utf8" });
}

test("source host manifests share the Git-derived next release identity", () => {
  const root = fixture();
  try {
    const result = runCheck(root);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("source metadata rejects a stale manually copied version", () => {
  const root = fixture({ claude: "0.1.28" });
  try {
    const result = runCheck(root);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      "Claude manifest version must match the derived source version 0.1.1",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("Codex source version must match the Git-derived release sequence", () => {
  const root = fixture({ codex: "0.1.2" });
  try {
    const result = runCheck(root);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      "Codex manifest version must match the derived source version 0.1.1",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("Claude manifest version must match the Git-derived release sequence", () => {
  const root = fixture({ claude: "0.1.2" });
  try {
    const result = runCheck(root);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      "Claude manifest version must match the derived source version 0.1.1",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("Codex plugin version must match the canonical plugin manifest", () => {
  const root = fixture({ codex: "0.1.2" });
  try {
    const result = runCheck(root, "--release");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(`Version mismatch: ${host} (0.1.1) and ${codex} (0.1.2)`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("missing or malformed host versions fail schema validation", () => {
  for (const versions of [
    { claude: null },
    { claude: "0.1.01" },
    { claude: "1.0" },
    { codex: null },
    { codex: "0.1.01" },
    { codex: "1.0" },
  ]) {
    const root = fixture(versions);
    try {
      const result = runCheck(root);
      expect(result.status).not.toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("release Standard version must match its canonical lockfile entry", () => {
  const root = fixture({ standard: "0.1.2", lock: "0.1.1" });
  try {
    const result = runCheck(root, "--release");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("bun.lock (0.1.1)");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("release plugin and Standard package versions cannot diverge", () => {
  const root = fixture({ standard: "0.1.2", lock: "0.1.2" });
  try {
    const result = runCheck(root, "--release");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Version mismatch");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

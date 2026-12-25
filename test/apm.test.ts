import { expect, test } from "bun:test";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = Bun.YAML.parse(await Bun.file(resolve(root, "apm.yml")).text()) as {
  targets: string[];
  dependencies: { apm: { git: string; path: string; ref: string }[] };
};
const lock = Bun.YAML.parse(await Bun.file(resolve(root, "apm.lock.yaml")).text()) as {
  apm_version: string;
  manifest_targets: string[];
  dependencies: {
    repo_url: string;
    host: string;
    virtual_path: string;
    resolved_commit: string;
    resolved_ref: string;
    package_type: string;
    name: string;
    deployed_file_hashes: Record<string, string>;
  }[];
  deployments: { kind: string; target: string; scope: string; value: string }[];
};

test("maintainer APM provenance locks only declared upstream skills for both project hosts", () => {
  expect(manifest.targets).toEqual(["claude", "codex"]);
  expect(lock.manifest_targets).toEqual(manifest.targets);
  expect(lock.apm_version).toMatch(/^\d+\.\d+\.\d+$/u);
  expect(Object.keys(manifest.dependencies)).toEqual(["apm"]);
  expect(lock.dependencies).toHaveLength(manifest.dependencies.apm.length);

  for (const declared of manifest.dependencies.apm) {
    const source = new URL(declared.git);
    expect(source.protocol).toBe("https:");
    expect(declared.ref).toMatch(/^[0-9a-f]{40}$/u);
    const matches = lock.dependencies.filter(
      (dependency) =>
        dependency.host === source.hostname &&
        dependency.repo_url === source.pathname.slice(1) &&
        dependency.virtual_path === declared.path,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]?.resolved_commit).toBe(declared.ref);
    expect(matches[0]?.resolved_ref).toBe(declared.ref);
    expect(matches[0]?.package_type).toBe("claude_skill");
  }
});

test("maintainer APM lock records identical upstream file hashes without bundled plugin activation", () => {
  for (const dependency of lock.dependencies) {
    const byTarget = (prefix: string) =>
      Object.fromEntries(
        Object.entries(dependency.deployed_file_hashes)
          .filter(([path]) => path.startsWith(prefix))
          .map(([path, hash]) => [path.slice(prefix.length), hash]),
      );
    const claudePrefix = `.claude/skills/${dependency.name}/`;
    const codexPrefix = `.agents/skills/${dependency.name}/`;
    const claudeFiles = byTarget(claudePrefix);
    const codexFiles = byTarget(codexPrefix);
    expect(claudeFiles).toEqual(codexFiles);
    expect(Object.keys(claudeFiles)).toContain("SKILL.md");
    expect(Object.keys(claudeFiles)).toContain("LICENSE");
    const hashes = Object.values(dependency.deployed_file_hashes);
    expect(hashes).toHaveLength(Object.keys(claudeFiles).length * 2);
    for (const hash of hashes) expect(hash).toMatch(/^sha256:[0-9a-f]{64}$/u);
  }

  for (const deployment of lock.deployments) {
    expect(deployment.kind).toBe("project-relative");
    expect(deployment.scope).toBe("project");
    const prefix = deployment.target === "claude" ? ".claude/skills/" : ".agents/skills/";
    expect(manifest.targets).toContain(deployment.target);
    expect(deployment.value.startsWith(prefix)).toBe(true);
  }
});

test("maintainer APM outputs are ignored by Git rather than becoming a second source tree", () => {
  const outputs = [
    ...lock.deployments.map(({ value }) => value),
    "apm_modules/",
    ".apm-local/installation",
  ];
  const ignored = Bun.spawnSync(["git", "check-ignore", "--no-index", ...outputs], { cwd: root });
  expect(ignored.exitCode).toBe(0);
  expect(ignored.stdout.toString().trim().split("\n")).toEqual(outputs);

  const tracked = Bun.spawnSync(
    ["git", "ls-files", "--", ".agents/skills", ".claude/skills", "apm_modules", ".apm-local"],
    { cwd: root },
  );
  expect(tracked.exitCode).toBe(0);
  expect(tracked.stdout.toString()).toBe("");
});

import { expect, test } from "bun:test";
import { execFileSync, spawnSync } from "node:child_process";
import { symlinkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { APP_SCHEMA, getUserAgent, getVersion, getApiPath } from "../src/index";
import { formatUserAgent } from "../src/app";
import { manifests } from "../src/layout";
import { readProject } from "../src/manifest";

const host = manifests.host;
const codexPlugin = manifests.codexPlugin;
const market = manifests.marketplace;
const standard = manifests.standard;
const standardCore = "packages/standard/core-toolchain.json";
const pluginCore = "plugins/rill/skills/rill/references/core-toolchain.json";
const files = [
  "package.json",
  "plugin.json",
  host,
  codexPlugin,
  market,
  standard,
  "oxfmt.json",
  ".bun-version",
  "toolchain/versions.json",
  standardCore,
];

test("Rill exposes only immutable metadata and resolves versions by unit", () => {
  expect(Object.isFrozen(APP_SCHEMA.features)).toBe(true);
  expect(Object.keys(APP_SCHEMA).sort()).toEqual([
    "appCode",
    "description",
    "displayName",
    "features",
    "license",
  ]);
  expect(getApiPath?.("health")).toBe("/api/health");
  expect(getApiPath?.("foo..bar/baz")).toBe("/api/foo..bar/baz");
  for (const invalid of ["../escape", "/absolute", "a?x=1", "a//b", "a%2e%2e/b", "a b", ".", ""]) {
    expect(() => getApiPath?.(invalid)).toThrow("Invalid API route");
  }
  for (const [unit, file] of [
    ["standard", standard],
    ["plugin", "plugin.json"],
  ] as const) {
    const { name, version } = JSON.parse(readFileSync(file, "utf8"));
    const resolved = getVersion(unit);
    if (version !== undefined) expect(resolved).toBe(version);
    expect(resolved).toMatch(/^0\.1\.[0-9]+$/);
    expect(getUserAgent?.(unit)).toBe(`${name.replace(/^@/, "").replace("/", "-")}/${resolved}`);
  }
  expect(formatUserAgent({ name: "@demo/tool", version: "1.2.3-rc.1" })).toBe(
    "demo-tool/1.2.3-rc.1",
  );
  for (const unit of [
    { name: "Bad Name", version: "1.2.3" },
    { name: "tool", version: "1.2" },
    { name: "tool", version: "1.2.3\r\nX-Evil: 1" },
  ]) {
    expect(() => formatUserAgent(unit)).toThrow("Invalid release identity");
  }
});

test("metadata sync derives every host manifest from the project schema and Git release line", () => {
  const root = mkdtempSync(join(tmpdir(), "metadata-"));
  const at = (file: string) => join(root, file);
  const read = (file: string) => readFileSync(at(file), "utf8");
  const snapshot = () => [...files, pluginCore].map(read);
  const run = (mode: string) =>
    spawnSync(process.execPath, [resolve("scripts/metadata.ts"), mode], {
      cwd: root,
      encoding: "utf8",
    });
  try {
    for (const file of files) {
      mkdirSync(dirname(at(file)), { recursive: true });
      writeFileSync(at(file), readFileSync(file));
    }
    execFileSync("cp", ["-a", resolve("plugins/rill/skills"), join(root, "plugins/rill/skills")]);
    execFileSync("cp", [
      "-a",
      resolve("plugins/rill/.claude-plugin/icon.png"),
      join(root, "plugins/rill/.claude-plugin/icon.png"),
    ]);
    symlinkSync(resolve("node_modules"), join(root, "node_modules"), "dir");
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.name", "Metadata test");
    git("config", "user.email", "metadata@example.invalid");
    git("add", ".");
    git("commit", "-qm", "baseline");
    git("tag", "v0.1.0");
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    git("checkout", "-qb", "topic");
    const manifest = JSON.parse(read("package.json"));
    manifest.description = "Updated";
    writeFileSync(at("package.json"), JSON.stringify(manifest));
    const before = snapshot();
    expect(run("check").stderr).toContain("metadata drift");
    expect(snapshot()).toEqual(before);
    const synced = run("sync");
    expect(synced.stderr).toBe("");
    expect(synced.status).toBe(0);
    const after = snapshot();
    expect(run("check").status).toBe(0);
    expect(run("sync").status).toBe(0);
    expect(snapshot()).toEqual(after);
    for (const file of ["plugin.json", host])
      expect(JSON.parse(read(file)).description).toBe("Updated");
    expect(JSON.parse(read(market)).plugins[0].description).toBe("Updated");
    expect(JSON.parse(read(host)).version).toBe("0.1.1");
    expect(JSON.parse(read("plugin.json")).version).toBeUndefined();
    expect(JSON.parse(read(codexPlugin)).version).toBe("0.1.1");
    expect(JSON.parse(read(standard))).not.toHaveProperty("version");
    expect(read(standardCore)).toBe(read(pluginCore));
    const versions = JSON.parse(read("toolchain/versions.json"));
    writeFileSync(at("toolchain/versions.json"), JSON.stringify({ ...versions, just: "99.0.0" }));
    expect(run("check").stderr).toContain("metadata drift");
    expect(run("sync").status).toBe(0);
    expect(JSON.parse(read(standardCore)).common.just).toBe("99.0.0");
    expect(read(standardCore)).toBe(read(pluginCore));
    writeFileSync(
      at("toolchain/versions.json"),
      JSON.stringify({ ...versions, just: "99.0.0-rc.1" }),
    );
    expect(run("sync").stderr).toContain("Missing stable exact core tool pin: just");
    writeFileSync(at("toolchain/versions.json"), JSON.stringify(versions));
    expect(run("sync").status).toBe(0);
    const claude = JSON.parse(read(host));
    claude.version = "9.9.9";
    writeFileSync(at(host), JSON.stringify(claude));
    expect(run("check").stderr).toContain("metadata drift");
    expect(run("sync").status).toBe(0);
    expect(JSON.parse(read(host)).version).toBe("0.1.1");
    // The project manifest is the one source for the project identity.
    const config = JSON.parse(read("package.json"));
    config.repository = "example/other";
    writeFileSync(at("package.json"), JSON.stringify(config));
    expect(run("check").stderr).toContain("metadata drift");
    expect(run("sync").status).toBe(0);
    for (const file of ["plugin.json", host, codexPlugin])
      expect(JSON.parse(read(file)).repository).toBe("https://github.com/example/other");
    expect(JSON.parse(read("plugin.json")).author.name).toBe("example");
    expect(JSON.parse(read(host)).author.name).toBe("example");
    expect(JSON.parse(read(codexPlugin)).author.name).toBe("example");
    expect(JSON.parse(read(market)).owner.name).toBe("example");

    const marketplace = JSON.parse(read(market));
    marketplace.plugins[0].source = {
      source: "archive",
      url: "https://github.com/hughzadora/rill/releases/latest/download/rill-plugin.zip",
    };
    writeFileSync(at(market), JSON.stringify(marketplace));
    expect(run("check").stderr).toContain("metadata drift");
    expect(run("sync").status).toBe(0);
    expect(JSON.parse(read(market)).plugins[0].source).toBe("./plugins/rill");

    const codex = JSON.parse(read(codexPlugin));
    codex.skills = "./skills/";
    writeFileSync(at(codexPlugin), JSON.stringify(codex));
    expect(run("check").stderr).toContain("metadata drift");
    expect(run("sync").status).toBe(0);
    expect(Array.isArray(JSON.parse(read(codexPlugin)).skills)).toBe(true);

    const unsupported = JSON.parse(read(market));
    unsupported.plugins[0].source = {
      source: "archive",
      url: "https://example.invalid/unknown.zip",
    };
    writeFileSync(at(market), JSON.stringify(unsupported));
    expect(run("sync").status).not.toBe(0);
    expect(JSON.parse(read(market)).plugins[0].source).toEqual(unsupported.plugins[0].source);

    writeFileSync(at("package.json"), readFileSync("package.json", "utf8"));
    writeFileSync(at(market), readFileSync(market));
    expect(run("sync").status).toBe(0);
    expect(run("check").status).toBe(0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("Rill native pin verification does not depend on the exported consumer contract", () => {
  const source = readFileSync("toolchain/check-pins.ts", "utf8");
  expect(source).not.toContain("@rill/standard");
  expect(source).toContain("project.toolPins()");
  expect(source).toContain("versions.json");
});

test("bun-types must follow the .bun-version runtime pin", () => {
  const root = mkdtempSync(join(tmpdir(), "pins-bun-"));
  try {
    for (const dir of ["node_modules", "packages"])
      symlinkSync(resolve(dir), join(root, dir), "dir");
    writeFileSync(join(root, ".bun-version"), readFileSync(".bun-version"));
    const git = spawnSync("git", ["init", "--quiet"], { cwd: root });
    expect(git.status).toBe(0);
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    manifest.devDependencies["bun-types"] = "0.0.1";
    writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
    const result = spawnSync(process.execPath, [resolve("toolchain/check-pins.ts")], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("bun-types must match .bun-version");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

function readWith(mutate: (manifest: any) => void) {
  const root = mkdtempSync(join(tmpdir(), "project-metadata-"));
  try {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    mutate(manifest);
    writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
    return readProject(root).app;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("project metadata validates features, immutability and root fields", () => {
  const enabled = readWith((manifest) => {
    Object.assign(manifest.appMeta.features, {
      web: true,
      api: { prefix: "/api/v1" },
      storage: { prefix: "demo" },
      pagination: { pageSize: 30 },
      cli: { binaries: ["tool", "quality"] },
      plugin: {
        marketplace: "demo",
        category: "tools",
        codexCategory: "Productivity",
        shortDescription: "Short",
        longDescription: "Long",
        homepage: "https://example.com/demo",
        documentationUrl: "https://example.com/docs",
        supportUrl: "https://example.com/support",
        keywords: ["agent-tools", "engineering"],
        capabilities: ["Research", "Review"],
        defaultPrompt: ["Review this project."],
        brandColor: "#24324A",
        icon: "./.claude-plugin/icon.png",
      },
      standard: true,
    });
  });
  expect(enabled.features).toEqual({
    web: true,
    api: { prefix: "/api/v1" },
    storage: { prefix: "demo" },
    pagination: { pageSize: 30 },
    cli: { binaries: ["tool", "quality"] },
    plugin: {
      marketplace: "demo",
      category: "tools",
      codexCategory: "Productivity",
      shortDescription: "Short",
      longDescription: "Long",
      homepage: "https://example.com/demo",
      documentationUrl: "https://example.com/docs",
      supportUrl: "https://example.com/support",
      keywords: ["agent-tools", "engineering"],
      capabilities: ["Research", "Review"],
      defaultPrompt: ["Review this project."],
      brandColor: "#24324A",
      icon: "./.claude-plugin/icon.png",
    },
    standard: true,
  });
  for (const mutate of [
    (manifest: any) => (manifest.appMeta.features.plugin.homepage = "not-a-url"),
    (manifest: any) => (manifest.appMeta.features.plugin.documentationUrl = "http://example.com"),
    (manifest: any) => (manifest.appMeta.features.plugin.keywords = ["same", "same"]),
    (manifest: any) => (manifest.appMeta.features.plugin.defaultPrompt = ["x".repeat(129)]),
    (manifest: any) => (manifest.appMeta.features.plugin.brandColor = "navy"),
  ])
    expect(() => readWith(mutate)).toThrow();
  expect(Object.isFrozen(enabled.features)).toBe(true);
  expect(Object.isFrozen(enabled.features.cli && enabled.features.cli.binaries)).toBe(true);
  expect(() =>
    readWith((manifest) => (manifest.appMeta.features.cli = { binaries: [] })),
  ).toThrow();
  for (const mutate of [
    (manifest: any) => (manifest.private = false),
    (manifest: any) => delete manifest.private,
    (manifest: any) => (manifest.version = "1.0.0"),
    (manifest: any) => (manifest.repository = 42),
    (manifest: any) => (manifest.type = "other"),
    (manifest: any) => (manifest.packageManager = ""),
    (manifest: any) => (manifest.workspaces = "packages/*"),
    (manifest: any) => (manifest.workspaces = ["packages/*", 1]),
    (manifest: any) => (manifest.scripts = { bad: 1 }),
    (manifest: any) => (manifest.dependencies = { bad: 1 }),
    (manifest: any) => (manifest.devDependencies = { bad: 1 }),
    (manifest: any) => (manifest.engines = { node: 1 }),
    (manifest: any) => (manifest.license = 1),
    (manifest: any) => (manifest.description = " "),
    (manifest: any) => (manifest.name = "other"),
    (manifest: any) => (manifest.appMeta.unknown = true),
    (manifest: any) => (manifest.appMeta.displayName = "bad\u0007name"),
    (manifest: any) => (manifest.appMeta.features.unknown = true),
    (manifest: any) => (manifest.appMeta.features.web = "yes"),
    (manifest: any) => (manifest.appMeta.features.api = true),
    (manifest: any) => (manifest.appMeta.features.api = { prefix: "//outside" }),
    (manifest: any) => (manifest.appMeta.features.api = { prefix: "/api", unknown: true }),
    (manifest: any) => (manifest.appMeta.features.api = {}),
    (manifest: any) => (manifest.appMeta.features.storage = { prefix: "Bad Slug" }),
    (manifest: any) => (manifest.appMeta.features.storage = { prefix: "demo", unknown: true }),
    (manifest: any) => (manifest.appMeta.features.pagination = { pageSize: 0 }),
    (manifest: any) => (manifest.appMeta.features.pagination = { pageSize: "2" }),
    (manifest: any) => (manifest.appMeta.features.pagination = { pageSize: 1.5 }),
    (manifest: any) => (manifest.appMeta.features.cli = { binaries: ["a", "a"] }),
    (manifest: any) => (manifest.appMeta.features.cli = { binaries: ["Bad"] }),
    (manifest: any) => (manifest.appMeta.features.plugin = { marketplace: "demo" }),
    (manifest: any) =>
      (manifest.appMeta.features.plugin = {
        marketplace: "demo",
        category: "tools",
        codexCategory: "Productivity",
        shortDescription: "Short",
        longDescription: "Long",
        unknown: true,
      }),
    (manifest: any) => delete manifest.appMeta.features.plugin.longDescription,
    (manifest: any) => (manifest.appMeta.features.standard = "true"),
  ]) {
    expect(() => readWith(mutate)).toThrow();
  }
});

test("api pins require string dependency values", () => {
  const root = mkdtempSync(join(tmpdir(), "project-api-pins-"));
  try {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    writeFileSync(join(root, "package.json"), JSON.stringify(manifest));
    for (const file of [manifests.api, manifests.standard]) {
      mkdirSync(join(root, file, ".."), { recursive: true });
      writeFileSync(join(root, file), JSON.stringify(JSON.parse(readFileSync(file, "utf8"))));
    }
    const api = JSON.parse(readFileSync(manifests.api, "utf8"));
    api.dependencies.zod = ["4.6.7"];
    writeFileSync(join(root, manifests.api), JSON.stringify(api));
    expect(() => readProject(root).apiPins()).toThrow();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

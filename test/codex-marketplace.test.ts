import { expect, test } from "bun:test";
import {
  mkdtempSync,
  readFileSync,
  existsSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { manifests, pluginRoot } from "../src/layout";
import { sourceVersion } from "../src/release-sequence";
import { readProject, repositoryIdentity } from "../src/manifest";
import {
  claudePluginManifestSchema,
  codexPluginManifestSchema,
  marketplaceManifestSchema,
} from "../src/project-schema";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const skillsRoot = join(pluginRoot, "skills");
const skillNames = () =>
  readdirSync(skillsRoot)
    .filter((name) => statSync(join(skillsRoot, name)).isDirectory())
    .filter((name) => {
      try {
        return statSync(join(skillsRoot, name, "SKILL.md")).isFile();
      } catch {
        return false;
      }
    })
    .sort();

test("the shared repository Marketplace resolves one plugin directory for both hosts", () => {
  const marketplace = marketplaceManifestSchema.parse(read(manifests.marketplace));
  const { app } = readProject(process.cwd());
  const feature = app.features.plugin;
  if (!feature) throw new Error("Plugin feature must be enabled");
  expect(marketplace.name).toBe(feature.marketplace);
  expect(marketplace.plugins).toHaveLength(1);
  expect(marketplace.plugins[0].name).toBe(app.appCode);
  expect(marketplace.plugins[0].source).toBe(`./${pluginRoot}`);
  expect(resolve(".", marketplace.plugins[0].source, ".claude-plugin/plugin.json")).toBe(
    resolve(pluginRoot, ".claude-plugin/plugin.json"),
  );
  expect(resolve(".", marketplace.plugins[0].source, ".codex-plugin/plugin.json")).toBe(
    resolve(pluginRoot, ".codex-plugin/plugin.json"),
  );
  expect(manifests.codexPlugin).toBe(`${pluginRoot}/.codex-plugin/plugin.json`);
});

test("Codex compatibility manifest exposes the shared Skills without local install paths", () => {
  const manifest = codexPluginManifestSchema.parse(read(manifests.codexPlugin));
  expect(manifest.name).toBe("rill");
  expect(manifest.version).toBe(sourceVersion(process.cwd()));
  expect(claudePluginManifestSchema.parse(read(manifests.host)).version).toBe(
    sourceVersion(process.cwd()),
  );
  const { app } = readProject(process.cwd());
  const feature = app.features.plugin;
  if (!feature) throw new Error("Plugin feature must be enabled");
  expect(manifest.author.name).toBe(repositoryIdentity(process.cwd()).owner);
  expect(manifest.author.url).toBe(`https://github.com/${repositoryIdentity(process.cwd()).owner}`);
  expect(manifest.repository).toBe(repositoryIdentity(process.cwd()).url);
  expect(manifest.homepage).toBe(feature.homepage);
  expect(manifest.keywords).toEqual(feature.keywords);
  expect(manifest.interface).toEqual({
    displayName: app.displayName,
    shortDescription: feature.shortDescription,
    longDescription: feature.longDescription,
    developerName: repositoryIdentity(process.cwd()).owner,
    category: feature.codexCategory,
    capabilities: feature.capabilities,
    websiteURL: feature.homepage,
    defaultPrompt: feature.defaultPrompt,
    brandColor: feature.brandColor,
    composerIcon: feature.icon,
    logo: feature.icon,
  });
  expect(manifest.skills).toEqual(skillNames().map((name) => `./skills/${name}`));
  expect(manifest.interface.defaultPrompt.length).toBeLessThanOrEqual(3);
  expect(manifest.interface.defaultPrompt.every((prompt) => prompt.length <= 128)).toBe(true);
  expect(manifest.interface.composerIcon).toBe(feature.icon);
  expect(manifest.interface.logo).toBe(feature.icon);
  expect(existsSync(join(pluginRoot, feature.icon.slice(2)))).toBe(true);
});

test("Codex listing metadata rejects incomplete or unsafe presentation fields", () => {
  const manifest = codexPluginManifestSchema.parse(read(manifests.codexPlugin));
  const invalid = [
    { ...manifest, homepage: "not-a-url" },
    { ...manifest, keywords: ["duplicate", "duplicate"] },
    { ...manifest, interface: { ...manifest.interface, brandColor: "navy" } },
    {
      ...manifest,
      interface: { ...manifest.interface, defaultPrompt: ["one", "two", "three", "four"] },
    },
    {
      ...manifest,
      interface: { ...manifest.interface, defaultPrompt: ["x".repeat(129)] },
    },
    {
      ...manifest,
      interface: { ...manifest.interface, composerIcon: "./../outside.png" },
    },
    {
      ...manifest,
      interface: { ...manifest.interface, composerIcon: "./..\\outside.png" },
    },
  ];
  for (const candidate of invalid)
    expect(codexPluginManifestSchema.safeParse(candidate).success).toBe(false);
});

test("Claude and Codex plugin manifests share publisher and discovery metadata", () => {
  const claude = claudePluginManifestSchema.parse(read(manifests.host));
  const codex = codexPluginManifestSchema.parse(read(manifests.codexPlugin));
  const { app } = readProject(process.cwd());
  const feature = app.features.plugin;
  if (!feature) throw new Error("Plugin feature must be enabled");
  for (const manifest of [claude, codex]) {
    expect(manifest.name).toBe("rill");
    expect(manifest.description).toBe(app.description);
    expect(manifest.author).toEqual({
      name: repositoryIdentity(process.cwd()).owner,
      url: `https://github.com/${repositoryIdentity(process.cwd()).owner}`,
    });
    expect(manifest.repository).toBe(repositoryIdentity(process.cwd()).url);
    expect(manifest.homepage).toBe(feature.homepage);
    expect(manifest.keywords).toEqual(feature.keywords);
    expect(manifest.version).toBe(sourceVersion(process.cwd()));
    expect(manifest.skills).toEqual(skillNames().map((name) => `./skills/${name}`));
  }
  expect(claude.displayName).toBe(app.displayName);
  expect(claude.icon).toBe(feature.icon);
  expect(claude.documentationUrl).toBe(feature.documentationUrl);
  expect(claude.supportUrl).toBe(feature.supportUrl);
});

test("Codex and Claude plugin payloads share one source of truth for Skills", () => {
  const claude = claudePluginManifestSchema.parse(read(manifests.host));
  const codex = codexPluginManifestSchema.parse(read(manifests.codexPlugin));
  expect(claude.name).toBe(codex.name);
  expect(claude.version).toBe(sourceVersion(process.cwd()));
  expect(codex.version).toBe(sourceVersion(process.cwd()));
  expect(claude.skills).toEqual(codex.skills);
  const names = skillNames();
  expect(names).toContain("rill");
  expect(names).toContain("phase-acceptance");
  for (const name of names) {
    const skill = readFileSync(join(skillsRoot, name, "SKILL.md"), "utf8");
    expect(skill.startsWith("---\nname:")).toBe(true);
  }
  expect(readFileSync(join(pluginRoot, "adapters/codex.md"), "utf8")).toContain(
    "Discover the current session's actual tools/MCPs",
  );
  expect(readFileSync(join(pluginRoot, "adapters/claude-code.md"), "utf8")).toContain(
    "AskUserQuestion",
  );
});

test("release ZIP requires both host manifests and preserves the Codex overlay", () => {
  const directory = mkdtempSync(join(tmpdir(), "rill-codex-zip-"));
  const staged = join(directory, "plugin");
  const archive = join(directory, "rill-plugin.zip");
  try {
    execFileSync("cp", ["-a", resolve(pluginRoot), staged]);
    const claude = claudePluginManifestSchema.parse(
      JSON.parse(readFileSync(join(staged, ".claude-plugin/plugin.json"), "utf8")),
    );
    const codex = codexPluginManifestSchema.parse(
      JSON.parse(readFileSync(join(staged, ".codex-plugin/plugin.json"), "utf8")),
    );
    expect(claude.version).toBe(sourceVersion(process.cwd()));
    expect(codex.version).toBe(sourceVersion(process.cwd()));
    expect(claude.skills).toEqual(codex.skills);
    const result = spawnSync(
      "python3",
      [resolve("scripts/package-plugin-zip.py"), staged, archive],
      {
        encoding: "utf8",
      },
    );
    expect(result.status).toBe(0);
    const listing = execFileSync(
      "python3",
      [
        "-c",
        "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); print('|'.join(z.namelist()))",
        archive,
      ],
      { encoding: "utf8" },
    );
    expect(listing).toContain(".claude-plugin/plugin.json");
    expect(listing).toContain(".codex-plugin/plugin.json");
    expect(listing).toContain("skills/rill/SKILL.md");
    expect(listing).toContain("skills/phase-acceptance/SKILL.md");
    expect(listing).toContain(".claude-plugin/icon.png");

    const codexPath = join(staged, ".codex-plugin/plugin.json");
    const codexManifest = readFileSync(codexPath, "utf8");
    rmSync(codexPath);
    const missing = spawnSync(
      "python3",
      [resolve("scripts/package-plugin-zip.py"), staged, archive],
      {
        encoding: "utf8",
      },
    );
    expect(missing.status).not.toBe(0);
    expect(missing.stderr).toContain("Codex compatibility manifest is missing");
    writeFileSync(codexPath, codexManifest);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

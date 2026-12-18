import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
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
  expect(manifest.author.name).toBe(repositoryIdentity(process.cwd()).owner);
  expect(manifest.repository).toBe(repositoryIdentity(process.cwd()).url);
  const { app } = readProject(process.cwd());
  const feature = app.features.plugin;
  if (!feature) throw new Error("Plugin feature must be enabled");
  expect(manifest.interface).toEqual({
    displayName: app.displayName,
    shortDescription: feature.shortDescription,
    longDescription: feature.longDescription,
    developerName: repositoryIdentity(process.cwd()).owner,
    category: feature.codexCategory,
  });
  expect(manifest.skills).toEqual(skillNames().map((name) => `./skills/${name}`));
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
  expect(readFileSync(join(pluginRoot, "adapters/codex.md"), "utf8")).toContain("Codex supplies");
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

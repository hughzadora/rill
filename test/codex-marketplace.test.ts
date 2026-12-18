import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { manifests, pluginRoot } from "../src/layout";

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

test("the shared GitHub Release marketplace remains the only catalog", () => {
  const marketplace = read(manifests.marketplace);
  expect(marketplace.name).toBe("rill");
  expect(marketplace.plugins).toHaveLength(1);
  expect(marketplace.plugins[0].name).toBe("rill");
  expect(marketplace.plugins[0].source).toEqual({
    source: "archive",
    url: "https://github.com/hughzadora/rill/releases/latest/download/rill-plugin.zip",
  });
  expect(manifests.codexPlugin).toBe("plugins/rill/.codex-plugin/plugin.json");
});

test("Codex compatibility manifest exposes the shared Skills without local install paths", () => {
  const manifest = read(manifests.codexPlugin);
  expect(manifest.name).toBe("rill");
  expect(manifest.version).toBeUndefined();
  expect(manifest.author.name).toBe("hughzadora");
  expect(manifest.repository).toBe("https://github.com/hughzadora/rill");
  expect(manifest.interface).toMatchObject({
    displayName: "Rill",
    developerName: "hughzadora",
    category: "Productivity",
  });
  expect(manifest.skills).toBe("./skills/");
  expect(manifest.mcp).toBeUndefined();
  expect(manifest.hooks).toBeUndefined();
});

test("Codex and Claude plugin payloads share one source of truth for Skills", () => {
  const claude = read(manifests.host);
  const codex = read(manifests.codexPlugin);
  expect(claude.name).toBe(codex.name);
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
    for (const path of [".claude-plugin/plugin.json", ".codex-plugin/plugin.json"]) {
      const manifestPath = join(staged, path);
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      manifest.version = "0.1.28";
      writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    }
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

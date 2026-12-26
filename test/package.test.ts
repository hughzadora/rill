import { expect, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";

import marketplace from "../.claude-plugin/marketplace.json" with { type: "json" };
import rootPackage from "../package.json" with { type: "json" };
import claude from "../plugins/rill/.claude-plugin/plugin.json" with { type: "json" };
import codex from "../plugins/rill/.codex-plugin/plugin.json" with { type: "json" };

const root = resolve(import.meta.dirname, "..");
const pluginRoot = resolve(root, "plugins/rill");

const sharedMetadata = [
  "name",
  "version",
  "description",
  "author",
  "repository",
  "license",
  "homepage",
  "keywords",
  "skills",
] as const;

test.each(sharedMetadata)("native manifests agree on %s", (key) => {
  expect(codex[key]).toEqual(claude[key]);
});

test("catalog resolves the canonical native package", () => {
  expect(marketplace.name).toBe(claude.name);
  expect(rootPackage.name).toBe(claude.name);
  expect(marketplace.plugins).toHaveLength(1);
  const entry = marketplace.plugins[0];
  expect(entry?.name).toBe(claude.name);
  expect(entry?.description).toBe(claude.description);
  expect(marketplace.owner.name).toBe(claude.author.name);
  expect(resolve(root, entry?.source ?? "")).toBe(pluginRoot);
});

test("both hosts discover one shared directory of valid Skill entries", () => {
  expect(claude.skills).toBe("./skills/");
  const directory = resolve(pluginRoot, claude.skills);
  const skills = readdirSync(directory, { withFileTypes: true }).filter((entry) =>
    entry.isDirectory(),
  );
  expect(skills.map((skill) => skill.name).sort()).toEqual([
    "brainstorming",
    "explore",
    "github-actions",
    "grilling",
    "phase-acceptance",
    "rebuild",
    "rill",
    "visual-companion",
    "writing-plans",
  ]);

  for (const skill of skills) {
    expect(skill.name).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    const document = readFileSync(resolve(directory, skill.name, "SKILL.md"), "utf8");
    const frontmatter = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/u.exec(document);
    expect(frontmatter?.[1]).toBeDefined();
    expect(frontmatter?.[2]?.trim()).toBeTruthy();

    const metadata = Bun.YAML.parse(frontmatter?.[1] ?? "") as {
      name: string;
      description: string;
    };
    expect(metadata.name).toBe(skill.name);
    expect(metadata.description.trim()).toBeTruthy();
  }
});

test("host display identity and icons retain a shared asset", () => {
  expect(codex.interface.displayName).toBe(claude.displayName);
  expect(codex.interface.developerName).toBe(claude.author.name);
  expect(codex.interface.websiteURL).toBe(claude.homepage);
  expect(codex.interface.composerIcon).toBe(claude.icon);
  expect(codex.interface.logo).toBe(claude.icon);
  const icon = statSync(resolve(pluginRoot, claude.icon));
  expect(icon.isFile()).toBe(true);
  expect(icon.size).toBeGreaterThan(0);
});

test("the shipped Rill license retains the repository license bytes", () => {
  const repositoryLicense = readFileSync(resolve(root, "LICENSE"));
  const pluginLicense = readFileSync(resolve(pluginRoot, "LICENSE"));
  expect(pluginLicense.equals(repositoryLicense)).toBe(true);
});

test("the native Bun package manager matches the mise pin", () => {
  const mise = Bun.TOML.parse(readFileSync(resolve(root, "mise.toml"), "utf8")) as {
    tools: { bun: string };
  };
  expect(rootPackage.packageManager).toBe(`bun@${mise.tools.bun}`);
});

test("the authoritative README and its translation pin the installed marketplace version", () => {
  const entry = `claude plugin marketplace add hughzadora/rill#v${claude.version}`;
  const english = readFileSync(resolve(root, "README.md"), "utf8");
  const chinese = readFileSync(resolve(root, "README.zh-CN.md"), "utf8");
  expect(english).toContain(entry);
  expect(chinese).toContain(entry);
  expect(english).toContain("(README.zh-CN.md)");
  expect(chinese).toContain("(README.md)");
});

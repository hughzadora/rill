import { expect, test } from "bun:test";
import { readdirSync } from "node:fs";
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

test("both hosts discover one shared directory of valid Skill entries", async () => {
  expect(claude.skills).toBe("./skills/");
  const directory = resolve(pluginRoot, claude.skills);
  const skills = readdirSync(directory, { withFileTypes: true }).filter((entry) =>
    entry.isDirectory(),
  );
  expect(skills.length).toBeGreaterThan(0);

  for (const skill of skills) {
    expect(skill.name).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    const document = await Bun.file(resolve(directory, skill.name, "SKILL.md")).text();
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

test("host display identity and icons retain a shared asset", async () => {
  expect(codex.interface.displayName).toBe(claude.displayName);
  expect(codex.interface.developerName).toBe(claude.author.name);
  expect(codex.interface.websiteURL).toBe(claude.homepage);
  expect(codex.interface.composerIcon).toBe(claude.icon);
  expect(codex.interface.logo).toBe(claude.icon);
  const icon = Bun.file(resolve(pluginRoot, claude.icon));
  expect(await icon.exists()).toBe(true);
  expect(icon.size).toBeGreaterThan(0);
});

test("the shipped Rill license retains the repository license bytes", async () => {
  const repositoryLicense = await Bun.file(resolve(root, "LICENSE")).arrayBuffer();
  const pluginLicense = await Bun.file(resolve(pluginRoot, "LICENSE")).arrayBuffer();
  expect(new Uint8Array(pluginLicense)).toEqual(new Uint8Array(repositoryLicense));
});

test("the native Bun package manager matches the mise pin", async () => {
  const mise = Bun.TOML.parse(await Bun.file(resolve(root, "mise.toml")).text()) as {
    tools: { bun: string };
  };
  expect(rootPackage.packageManager).toBe(`bun@${mise.tools.bun}`);
});

test("the authoritative README and its translation pin the installed marketplace version", async () => {
  const entry = `claude plugin marketplace add hughzadora/rill#v${claude.version}`;
  const english = await Bun.file(resolve(root, "README.md")).text();
  const chinese = await Bun.file(resolve(root, "README.zh-CN.md")).text();
  expect(english).toContain(entry);
  expect(chinese).toContain(entry);
  expect(english).toContain("(README.zh-CN.md)");
  expect(chinese).toContain("(README.md)");
});

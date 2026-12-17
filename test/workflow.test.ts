import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { pluginRoot, root } from "../src/layout";

const read = (path: string) => readFileSync(path, "utf8");
const skillRoot = `${pluginRoot}/skills`;
const expectedSkills = [
  "brainstorming",
  "grilling",
  "phase-acceptance",
  "rebuild",
  "rill",
  "visual-companion",
];

test("Claude Code can discover the intended Skills from their directories", () => {
  const discovered = readdirSync(skillRoot)
    .filter((name) => existsSync(`${skillRoot}/${name}/SKILL.md`))
    .sort();
  expect(discovered).toEqual(expectedSkills);

  for (const name of expectedSkills) {
    const skill = read(`${skillRoot}/${name}/SKILL.md`);
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
    expect(frontmatter).not.toBeNull();
    const metadata = Bun.YAML.parse(frontmatter![1]!) as {
      name?: unknown;
      description?: unknown;
    };
    expect(metadata.name).toBe(name);
    expect(typeof metadata.description).toBe("string");
    expect(metadata.description).not.toBe("");
  }

  expect(read(`${skillRoot}/grilling/SKILL.md`)).toContain("disable-model-invocation: true");
  expect(read(`${skillRoot}/brainstorming/builder-check-prompt.md`)).toContain(
    "Read [DOCUMENT_PATH]",
  );
  expect(read(`${skillRoot}/brainstorming/SKILL.md`)).toContain("AskUserQuestion");
  expect(read(`${skillRoot}/rebuild/SKILL.md`)).toContain("pin the fallback");
});

test("README language mirrors keep runnable commands and diagrams aligned", () => {
  const english = read("README.md");
  const chinese = read("README.zh-CN.md");
  expect((english.match(/^## /gm) ?? []).length).toBe((chinese.match(/^## /gm) ?? []).length);
  expect((english.match(/^```mermaid$/gm) ?? []).length).toBe(
    (chinese.match(/^```mermaid$/gm) ?? []).length,
  );
  const commands = (content: string) =>
    [...content.matchAll(/^```(?:sh|bash|text)\n([\s\S]*?)^```$/gm)].map((match) => match[1]);
  expect(commands(english)).toEqual(commands(chinese));
});

const deliveryContracts = [
  read(`${root}/AGENTS.md`),
  read(`${root}/.github/CONTRIBUTING.md`),
  read(`${root}/docs/agent-development.md`),
  read(`${root}/${pluginRoot}/adapters/claude-code.md`),
  read(`${skillRoot}/rill/SKILL.md`),
  read(`${skillRoot}/phase-acceptance/SKILL.md`),
].join("\n");

test("foreground coordinator owns protected squash merge", () => {
  expect(deliveryContracts).toContain("foreground primary coordinator");
  expect(read(`${root}/.github/CONTRIBUTING.md`)).toContain(
    "gh pr merge <number> --squash --auto --match-head-commit <candidate sha>",
  );
  expect(deliveryContracts).toContain("release verification");
  expect(deliveryContracts).toContain("owns cleanup");
});

test("background agents return candidate evidence without merge authority", () => {
  expect(deliveryContracts).toContain("exact full head SHA");
  expect(deliveryContracts).toContain("review evidence");
  expect(deliveryContracts).toContain("cleanup ownership");
  expect(deliveryContracts).toContain("never merge");
});

test("foreground denial stops without delegating around the boundary", () => {
  expect(deliveryContracts).toContain("actual foreground denial");
  expect(deliveryContracts).toContain("stop without delegation around that boundary");
  expect(deliveryContracts).not.toContain("delegate the merge");
});

test("stale-head protection binds the merge to the reviewed candidate", () => {
  expect(deliveryContracts).toContain("--match-head-commit");
  expect(deliveryContracts).toContain("stale head");
  expect(deliveryContracts).toContain("moved branch cannot replace the reviewed candidate");
});

test("upstream-derived Skills retain the registered license notices", () => {
  const registerPath = `${skillRoot}/rill-heritage/references/register.json`;
  const register = JSON.parse(read(registerPath)) as {
    entries: Array<{ id: string; license: { notice: string }; integration: string[] }>;
  };
  const companion = register.entries.find((entry) => entry.id === "superpowers-visual-companion");
  const brainstorming = register.entries.find((entry) => entry.id === "superpowers-brainstorming");
  const grilling = register.entries.find((entry) => entry.id === "mattpocock-grilling");
  expect(companion?.integration).toContain("plugins/rill/skills/visual-companion");
  expect(brainstorming?.integration).toContain("plugins/rill/skills/brainstorming");
  expect(grilling?.integration).toContain("plugins/rill/skills/grilling");
  for (const entry of [companion, brainstorming, grilling]) {
    expect(entry).toBeDefined();
    expect(existsSync(entry!.license.notice)).toBe(true);
  }
});

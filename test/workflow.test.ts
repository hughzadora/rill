import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { pluginRoot, root } from "../src/layout";

const read = (path: string) => readFileSync(path, "utf8");
const skillRoot = `${root}/${pluginRoot}/skills`;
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

const deliveryContracts = {
  agents: read(`${root}/AGENTS.md`),
  contributing: read(`${root}/.github/CONTRIBUTING.md`),
  handbook: read(`${root}/docs/agent-development.md`),
  adapter: read(`${root}/${pluginRoot}/adapters/claude-code.md`),
  rillSkill: read(`${skillRoot}/rill/SKILL.md`),
  phaseAcceptanceSkill: read(`${skillRoot}/phase-acceptance/SKILL.md`),
};
for (const [name, contract] of Object.entries(deliveryContracts)) {
  deliveryContracts[name as keyof typeof deliveryContracts] = contract.replace(/\s+/g, " ");
}

// The three-layer split between local feedback, hosted verification and
// independent review is owned by these six documents.
const splitContracts = {
  agents: deliveryContracts.agents,
  contributing: deliveryContracts.contributing,
  handbook: deliveryContracts.handbook,
  engineering: read(`${skillRoot}/rill/references/engineering.md`).replace(/\s+/g, " "),
  rillSkill: deliveryContracts.rillSkill,
  phaseAcceptanceSkill: deliveryContracts.phaseAcceptanceSkill,
};
const lefthook = read(`${root}/lefthook.yml`);
const hostedCi = read(`${root}/.github/workflows/ci.yml`);

test("documentation contracts assign protected squash merge to foreground coordinator", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("foreground primary coordinator");
    expect(contract).toContain("--match-head-commit");
  }
  expect(deliveryContracts.contributing).toContain(
    "gh pr merge <number> --squash --auto --match-head-commit <candidate sha>",
  );
  expect(deliveryContracts.contributing).toContain(
    "independent review passes on the exact candidate with no unresolved material findings",
  );
  expect(deliveryContracts.agents).toContain("release verification");
  expect(deliveryContracts.agents).toContain("owns cleanup");
  expect(deliveryContracts.handbook).toContain("release verification");
  expect(deliveryContracts.handbook).toContain("cleanup");
});

test("background agents return candidate evidence without merge authority", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("exact full head SHA");
    expect(contract).toContain("review evidence");
    expect(contract).toContain("cleanup ownership");
  }
  expect(deliveryContracts.agents).toContain("never merge");
  expect(deliveryContracts.handbook).toContain("never transfer the merge to a background agent");
  expect(deliveryContracts.adapter).toContain(
    "a background Delivery Agent returns evidence and has no merge authority",
  );
  expect(deliveryContracts.adapter).not.toContain(
    "Delivery Agent, who uses native protected PR merge and release",
  );
});

test("foreground denial retains the PR and stops without delegation", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("retain the reviewed PR");
    expect(contract).toMatch(/denial|denied/);
  }
  expect(deliveryContracts.agents).toContain("never delegate");
  expect(deliveryContracts.handbook).toContain("never transfer the merge");
});

test("stale-head protection binds the merge to the reviewed candidate", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("--match-head-commit");
  }
  expect(deliveryContracts.contributing).toContain("branch moved after the candidate was");
  expect(deliveryContracts.handbook).toContain("stale head");
  expect(deliveryContracts.phaseAcceptanceSkill).toContain(
    "moved branch cannot replace the reviewed candidate",
  );
});

test("the staged hook checks run with the repository configuration", () => {
  expect(lefthook).toContain("bun --bun run oxlint -c .oxlintrc.json {staged_files}");
  expect(lefthook).toContain("bun --bun run oxfmt --check -c oxfmt.json {staged_files}");
  expect(lefthook).toContain('run: bun --bun run commitlint --edit "{1}"');
  expect(lefthook).toContain("run: just workflow-lint");
});

test("local checks are scoped to affected inputs while hosted verification stays complete", () => {
  for (const contract of Object.values(splitContracts)) {
    expect(contract).toContain("staged feedback");
    expect(contract).toContain("authoritative");
    expect(contract).toContain("independent review");
    expect(contract).toContain("gate, toolchain and release changes");
    expect(contract).toContain("integrated phase acceptance");
  }
  expect(deliveryContracts.contributing).not.toContain(
    "Run `just check` before every pull request",
  );
  expect(deliveryContracts.contributing).toContain("full local `just check` stays mandatory");
  expect(deliveryContracts.contributing).not.toContain("run `just workflow-lint` on Linux");
  expect(deliveryContracts.contributing).toContain("commit-msg hook runs commitlint");
  expect(deliveryContracts.contributing).toContain(
    "pre-push hook runs repository-wide `just workflow-lint`",
  );
  expect(deliveryContracts.agents).toContain("pre-push hook runs `just workflow-lint`");
  expect(deliveryContracts.contributing).toContain(
    "`semgrep-cloud-platform/scan` run as separate hosted checks",
  );
  expect(deliveryContracts.handbook).toContain(
    "`semgrep-cloud-platform/scan` run as separate hosted checks",
  );
});

test("the hosted gate still runs the complete check on the exact candidate", () => {
  expect(hostedCi).toContain("Run all repository gates on the exact head");
  expect(hostedCi).toContain("run: just check");
  expect(hostedCi).toContain('run: just commits "$BASE" "$HEAD_SHA"');
  expect(hostedCi).toContain("just release-package");
  expect(hostedCi).not.toContain("staged feedback");
  expect(hostedCi).not.toContain("integrated phase acceptance");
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

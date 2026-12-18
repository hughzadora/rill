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

test("GitHub templates keep Issue requirements separate from PR delivery evidence", () => {
  const issue = read(`${root}/.github/ISSUE_TEMPLATE/delivery.md`);
  const pullRequest = read(`${root}/.github/PULL_REQUEST_TEMPLATE.md`);
  for (const heading of [
    "# Goal",
    "## Context",
    "## Deliverables",
    "## Constraints",
    "## Acceptance",
  ]) {
    expect(issue).toContain(heading);
  }
  expect(issue).toContain("positive, negative, failure, recovery, and integration");
  expect(issue).not.toContain("## Implementation");
  for (const heading of [
    "## Summary",
    "## Implementation",
    "## Verification",
    "## Review",
    "## Limitations and recovery",
  ]) {
    expect(pullRequest).toContain(heading);
  }
  expect(pullRequest).toContain("external result or review must be bound");
});

test("GitHub-backed agents must read Issue comments and linked PR reviews", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toMatch(/Issue body and comments/);
    expect(contract).toMatch(/review threads/);
  }
  expect(deliveryContracts.agents).toContain("Update the Issue body when a durable requirement");
  expect(deliveryContracts.contributing).toContain("leave the comment as the");
  expect(deliveryContracts.rillSkill).toContain("Do not copy them into the Issue");
});

test("documentation contracts assign protected squash merge to foreground coordinator", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("foreground primary coordinator");
    expect(contract).toContain("--match-head-commit");
  }
  expect(deliveryContracts.contributing).toContain(
    "gh pr merge <number> --squash --auto --match-head-commit <candidate sha>",
  );
  expect(deliveryContracts.contributing).toContain(
    "any independent review required by the owning Issue or applicable host risk policy is complete with no unresolved material findings",
  );
  expect(deliveryContracts.agents).toContain("release verification");
  expect(deliveryContracts.agents).toContain("task-owned cleanup");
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
  expect(deliveryContracts.handbook).toContain("they never merge");
  expect(deliveryContracts.adapter).toContain(
    "Background implementers and reviewers return the PR number, exact full head SHA, review evidence, findings and cleanup ownership; they never merge",
  );
  expect(deliveryContracts.adapter).not.toContain(
    "Delivery Agent, who uses native protected PR merge and release",
  );
});

test("Owner authorizes foreground PR merge after exact-candidate gates without per-PR approval", () => {
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("--auto");
    expect(contract).toContain("--match-head-commit");
  }
  expect(deliveryContracts.agents).toContain("per-PR, per-merge or routine release approval");
  expect(deliveryContracts.contributing).toContain("without per-PR or per-merge confirmation");
  expect(deliveryContracts.handbook).toContain(
    "Do not request per-PR or per-merge Owner confirmation",
  );
  expect(deliveryContracts.adapter).toContain("Do not ask for per-PR Owner confirmation");
  expect(deliveryContracts.agents.toLowerCase()).toContain(
    "never bypass native permissions or branch protections",
  );
});

test("Issue review gates remain distinct from GitHub approval rules", () => {
  const reviewGuide = read(`${root}/REVIEW.md`).replace(/\s+/g, " ");
  expect(reviewGuide).toContain("latest Owner-authored comments");
  expect(reviewGuide).toContain(
    "GitHub rulesets govern hosted required checks and formal approval counts",
  );
  expect(reviewGuide).toContain(
    "zero required approval count means no formal GitHub approval is required, not that independent review is unnecessary",
  );
  expect(reviewGuide).toContain(
    "If the sources conflict or the review requirement is unclear, stop and resolve it before merge",
  );
  for (const contract of Object.values(deliveryContracts)) {
    expect(contract).toContain("applicable host risk policy");
  }
  const isolation = read(`${root}/docs/native-isolation.md`);
  expect(isolation).toContain("`2.1.352`");
  expect(isolation).toContain("GH_TOKEN` and `GITHUB_TOKEN` are masked and");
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

test("staged feedback, hosted verification and independent review stay distinct", () => {
  const lefthook = read(`${root}/lefthook.yml`);
  const hostedCi = read(`${root}/.github/workflows/ci.yml`);
  const engineering = read(`${skillRoot}/rill/references/engineering.md`);
  const contributing = deliveryContracts.contributing;

  expect(lefthook).toContain("bun --bun run oxlint -c .oxlintrc.json {staged_files}");
  expect(lefthook).toContain("bun --bun run oxfmt --check -c oxfmt.json {staged_files}");
  expect(lefthook).toContain('run: bun --bun run commitlint --edit "{1}"');
  expect(lefthook).toContain("run: just workflow-lint");
  expect(contributing).toContain("pre-commit hook checks staged Oxlint/Oxfmt inputs");
  expect(contributing).toContain("pre-push runs repository-wide `just workflow-lint`");
  expect(contributing).toContain("Hosted `verify` remains the authoritative complete check");
  expect(contributing).toContain("Hosted CI is not independent semantic review");
  expect(engineering).toContain("Local hooks are fast feedback on staged inputs");
  expect(engineering).toContain("Hosted CI is not independent review");
  expect(hostedCi).toContain("Run all repository gates on the exact head");
  expect(hostedCi).toContain("run: just check");
  expect(hostedCi).toContain('run: just commits "$BASE" "$HEAD_SHA"');
  expect(hostedCi).toContain("just release-package");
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

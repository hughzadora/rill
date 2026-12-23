import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { root } from "../src/layout";
import { checkActionPins } from "../scripts/check-actions";

const read = (path: string) => readFileSync(path, "utf8");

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

test("GitHub templates keep requirements separate from delivery evidence", () => {
  const issue = read(`${root}/.github/ISSUE_TEMPLATE/delivery.md`);
  const pullRequest = read(`${root}/.github/PULL_REQUEST_TEMPLATE.md`);
  for (const heading of [
    "# Goal",
    "## Context",
    "## Deliverables",
    "## Constraints",
    "## Acceptance",
  ])
    expect(issue).toContain(heading);
  expect(issue).not.toContain("## Implementation");
  for (const heading of [
    "## Summary",
    "## Implementation",
    "## Verification",
    "## Review",
    "## Limitations and recovery",
  ])
    expect(pullRequest).toContain(heading);
});

test("the protected CI and release workflow use exact candidate identity", () => {
  const justfile = read(`${root}/justfile`);
  const ci = read(`${root}/.github/workflows/ci.yml`);
  const release = read(`${root}/.github/workflows/release.yml`);
  expect(justfile).toContain(
    "check: toolchain workflow-lint action-pins build pins metadata-check release-versions",
  );
  expect(justfile).toContain("release-package commit destination:");
  expect(justfile).not.toContain("release-package commit destination version:");
  expect(justfile).toContain("standard-pack destination:");
  expect(justfile).not.toContain("standard-pack destination version:");
  expect(ci).toContain('just release-package "$CANDIDATE" "$RUNNER_TEMP/candidate"');
  expect(ci).not.toContain('just release-package "$CANDIDATE" "$RUNNER_TEMP/candidate" "$VERSION"');
  expect(ci).toContain("Run all repository gates on the exact head");
  expect(ci).toContain("run: just check");
  expect(release).toContain("workflow_run:");
  expect(release).toContain('workflows: ["ci"]');
  expect(release).toContain(
    "actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2 (Node 24)",
  );
  expect(release).toContain(
    "actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2 (Node 24)",
  );
});

test("all GitHub Actions are SHA-pinned and match the verified runtime registry", () => {
  const result = checkActionPins(root);
  expect(result.workflows).toBeGreaterThan(0);
  expect(result.actions).toBe(8);
  const registry = JSON.parse(read(`${root}/toolchain/actions.json`)) as Record<
    string,
    { sha: string; runtime: string; metadata: string }
  >;
  expect(
    Object.values(registry).every((pin) => pin.runtime === "node24" || pin.runtime === "composite"),
  ).toBe(true);
  expect(Object.values(registry).every((pin) => pin.metadata.includes(pin.sha))).toBe(true);
});

test("native Pull Request Artifact examples use the installed CLI field names", () => {
  const contributing = read(`${root}/.github/CONTRIBUTING.md`);
  expect(contributing).toContain('gh pr-artifact list "$pr" --json number,name,commitOid');
  expect(contributing).toContain("--json name,commitOid,body");
  expect(contributing).toContain('-f body="$(cat evidence.md)" -f commit_oid="$head"');
});

test("GitHub Actions Skill preserves upstream diagnostics and explicit local-act budget policy", () => {
  const skill = read(`${root}/plugins/rill/skills/github-actions/SKILL.md`);
  const normalizedSkill = skill.replace(/\s+/g, " ");
  const upstream = `${root}/plugins/rill/skills/github-actions/references/upstream/actions-speedup`;
  const profile = read(`${upstream}/scripts/ci_profile.py`);
  const workflow = read(`${root}/.github/workflows/release.yml`);
  expect(skill).toContain("name: github-actions");
  expect(normalizedSkill).toContain("only when the Owner explicitly instructs");
  expect(normalizedSkill).toContain("does not change the embedded runtime");
  expect(normalizedSkill).toContain("Node 26 support");
  expect(normalizedSkill).toContain("MIT-licensed");
  expect(read(`${upstream}/LICENSE`)).toContain("MIT License");
  expect(read(`${upstream}/references/checklist.md`)).toContain("Items 1–10");
  expect(read(`${upstream}/references/checklist.md`)).toContain("| 16  |");
  expect(read(`${upstream}/PROVENANCE.md`)).toContain("README.md#acknowledgments");
  expect(read(`${upstream}/evals/results.md`).length).toBeGreaterThan(1000);
  expect(read(`${upstream}/references/code-layer.md`)).toContain("test");
  expect(profile).toContain('os.environ.get("RILL_GH_API_CALL_LIMIT", "100")');
  expect(read(`${upstream}/scripts/test_scripts.py`)).toContain(
    "test_default_api_call_budget_is_one_hundred",
  );
  expect(workflow).toContain("actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9");
  expect(workflow).toContain("actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333");
  expect(read(`${root}/justfile`)).toContain("scripts/test_scripts.py");
  expect(read(`${root}/justfile`)).toContain("action-pins");
  expect(read(`${root}/justfile`)).toContain("bun scripts/check-actions.ts");
  expect(read(`${root}/.github/workflows/release.yml`)).not.toContain("gh act");
  expect(read(`${root}/justfile`)).not.toContain("gh act");
});

test("READMEs provide substantive About and Acknowledgments and upstream notices remain", () => {
  for (const [file, about, acknowledgments] of [
    ["README.md", "About", "Acknowledgments"],
    ["README.zh-CN.md", "关于", "感谢"],
    ["plugins/rill/README.md", "About", "Acknowledgments"],
    ["packages/standard/templates/readme.md", "About", "Acknowledgments"],
    ["plugins/rill/skills/rill/references/readme-template.md", "About", "Acknowledgments"],
  ]) {
    const source = read(`${root}/${file}`);
    for (const heading of [about, acknowledgments]) {
      const section = source.split(`## ${heading}\n`)[1]?.split("\n## ")[0].trim();
      expect(section?.length).toBeGreaterThan(20);
    }
  }
  const plugin = read(`${root}/plugins/rill/README.md`);
  for (const notice of [
    "skills/rill-heritage/references/superpowers-LICENSE",
    "skills/rill-heritage/references/mattpocock-skills-LICENSE",
    "skills/rill-heritage/references/pstack-LICENSE",
    "skills/github-actions/references/upstream/actions-speedup/LICENSE",
  ]) {
    expect(plugin).toContain(notice);
    expect(existsSync(`${root}/plugins/rill/${notice}`)).toBe(true);
  }
  expect(existsSync(`${root}/plugins/rill/skills/rill-heritage/references/register.json`)).toBe(
    false,
  );
});

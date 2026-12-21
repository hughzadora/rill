import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const skill = (name: string) =>
  readFileSync(resolve(import.meta.dir, `../plugins/rill/skills/${name}/SKILL.md`), "utf8");

function includesAll(source: string, required: string[]) {
  for (const value of required) expect(source).toContain(value);
}

test("Superpowers brainstorming retains every upstream section and Rill's native interface", () => {
  const source = skill("brainstorming");
  includesAll(source, [
    "# Brainstorming",
    "## First: What Do You Actually Know?",
    "## Look Before You Ask",
    "## Your First Message",
    "## The Conversation",
    "## Play It Back",
    "## Size the Work",
    "## The Written Design",
    "## Red Flags",
    "## Visual Companion",
    "AskUserQuestion",
    "rill:writing-plans",
    "builder-check-prompt.md",
  ]);
  expect(source).not.toContain("superpowers:writing-plans");
  expect(source).not.toContain("docs/superpowers/specs/");
  expect(source).not.toContain("ask open questions");
});

test("brainstorming does not request routine approval when no material decision remains", () => {
  const source = skill("brainstorming");
  expect(source).toContain("AskUserQuestion is reserved for a material unresolved choice");
  expect(source).not.toContain(
    "present an approval choice through the native structured interface",
  );
  expect(source).not.toContain("Their approval covers the approach and the design");
});
test("Superpowers writing-plans retains every upstream planning section", () => {
  const source = skill("writing-plans");
  includesAll(source, [
    "# Writing Plans",
    "## Overview",
    "## Scope Check",
    "## File Structure",
    "## Task Right-Sizing",
    "## Step Granularity",
    "## Plan Document Header",
    "## Global Constraints",
    "## Review Focus",
    "## Task Structure",
    "## What a Step Contains",
    "## Self-Review",
    "## Execution Handoff",
    "Solo-agent (default)",
    "Rill main Skill",
  ]);
  expect(source).not.toContain("superpowers:subagent-driven-development");
  expect(source).not.toContain("superpowers:executing-plans");
  expect(source).not.toContain("docs/superpowers/plans/");
});

test("Matt Pocock grilling retains design tree, rounds and dependency frontier", () => {
  const source = skill("grilling");
  includesAll(source, [
    "design tree",
    "rounds",
    "frontier",
    "Recompute the frontier",
    "AskUserQuestion",
    "Finding _facts_ is the agent's job",
    "The stress test is done when the frontier is empty",
  ]);
  expect(source).toContain("disable-model-invocation: true");
  expect(source).not.toContain("dispatch a sub-agent");
});

test("rebuild requires the mandatory Standard evidence gate", () => {
  const source = skill("rebuild");
  expect(source).toContain("Rill Standard is a");
  expect(source).toContain("mandatory rebuild contract");
  expect(source).toContain("PASS`, `BLOCKED` or `UNVERIFIED");
  expect(source).toContain("BLOCKED` and `UNVERIFIED`\nare not acceptance");
  expect(source).toContain("completed Standard evidence matrix");
});

test("Rill operational Skills retain complete workflow and recovery structure", () => {
  includesAll(skill("rill"), [
    "### 1. Establish the authorized outcome",
    "### 2. Resolve material uncertainty",
    "### 3. Execute the smallest complete change",
    "### 4. Prove the result",
    "### 5. Deliver and close out",
    "Architect is optional, not a prerequisite",
    "Discover the actual host",
  ]);
  includesAll(skill("phase-acceptance"), [
    "## Assessment",
    "## Records and delivery",
    "PASS",
    "CHANGES REQUIRED",
    "BLOCKED",
    "exact candidate",
  ]);
  includesAll(skill("rebuild"), [
    "## Phase 1: pin the fallback",
    "## Phase 2: clear the old state",
    "## Phase 3: rewrite against the plan",
    "## Phase 4: remove every obsolete reference",
    "## Recovery",
  ]);
});

test("heritage register pins the exact upstream revisions and includes all adapted Skills", () => {
  const register = JSON.parse(
    readFileSync(
      resolve(import.meta.dir, "../plugins/rill/skills/rill-heritage/references/register.json"),
      "utf8",
    ),
  );
  const entries = new Map<string, { source: { revision: string } }>();
  for (const entry of register.entries as Array<{ id: string; source: { revision: string } }>) {
    entries.set(entry.id, entry);
  }
  expect(entries.get("superpowers-brainstorming")?.source.revision).toBe(
    "522986dabe61efd8bee711a6ffe30df679cf6195",
  );
  expect(entries.get("superpowers-writing-plans")?.source.revision).toBe(
    "522986dabe61efd8bee711a6ffe30df679cf6195",
  );
  expect(entries.get("mattpocock-grilling")?.source.revision).toBe(
    "dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf",
  );
});

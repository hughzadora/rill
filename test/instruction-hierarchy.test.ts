import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

test("the repository keeps one native root agent map", () => {
  expect(existsSync(resolve(root, "AGENTS.md"))).toBe(true);
});

test("no root CLAUDE.md adapter can shadow native discovery", () => {
  expect(existsSync(resolve(root, "CLAUDE.md"))).toBe(false);
});

test("Git tracks neither CLAUDE.md adapters nor generated APM sources", () => {
  const tracked = Bun.spawnSync(
    [
      "git",
      "ls-files",
      "--",
      "**/CLAUDE.md",
      "CLAUDE.md",
      ".agents/skills",
      ".claude/skills",
      "apm_modules",
      ".apm-local",
    ],
    {
      cwd: root,
    },
  );
  expect(tracked.exitCode).toBe(0);
  expect(tracked.stdout.toString()).toBe("");
});

test("the reference workspace owns a module agent map with resolvable local links", () => {
  const module = resolve(root, "examples/typescript/AGENTS.md");
  expect(existsSync(module)).toBe(true);
  const links = [...readFileSync(module, "utf8").matchAll(/\]\(([^)]+)\)/gu)]
    .map((match) => match[1] ?? "")
    .filter((target) => !target.startsWith("http"));
  expect(links.length).toBeGreaterThan(0);
  for (const target of links) {
    expect(existsSync(resolve(root, "examples/typescript", target))).toBe(true);
  }
});

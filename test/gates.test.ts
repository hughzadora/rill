import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const MAX_VERIFIABLE_COMPLEXITY_LIMIT = 1000;

function readComplexityLimit(parsed: unknown) {
  const rules = (parsed as { rules?: Record<string, { max?: unknown }[]> }).rules;
  const limit = rules?.["eslint/complexity"]?.[1]?.max;
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit <= 0) {
    throw new Error("eslint/complexity max must be a positive finite integer");
  }
  // The fixtures below generate one branch per unit of complexity, so a limit
  // beyond this bound cannot be verified by running them.
  if (limit > MAX_VERIFIABLE_COMPLEXITY_LIMIT) {
    throw new Error(
      `eslint/complexity max ${limit} exceeds the verifiable fixture limit ${MAX_VERIFIABLE_COMPLEXITY_LIMIT}`,
    );
  }
  return limit;
}

const complexityConfig = readFileSync(join(ROOT, ".oxlintrc.json"), "utf8");
const complexityLimit = readComplexityLimit(JSON.parse(complexityConfig));

test.each([0, -1, 1.5, Number.POSITIVE_INFINITY, "10", null])(
  "complexity configuration rejects invalid max %s",
  (max) => {
    const config = JSON.parse(complexityConfig);
    config.rules["eslint/complexity"][1].max = max;
    expect(() => readComplexityLimit(config)).toThrow(
      "eslint/complexity max must be a positive finite integer",
    );
  },
);

test("complexity configuration accepts the verifiable fixture limit", () => {
  const config = JSON.parse(complexityConfig);
  config.rules["eslint/complexity"][1].max = MAX_VERIFIABLE_COMPLEXITY_LIMIT;
  expect(readComplexityLimit(config)).toBe(MAX_VERIFIABLE_COMPLEXITY_LIMIT);
});

test("complexity configuration rejects a limit beyond the verifiable fixture limit", () => {
  const config = JSON.parse(complexityConfig);
  config.rules["eslint/complexity"][1].max = MAX_VERIFIABLE_COMPLEXITY_LIMIT + 1;
  expect(() => readComplexityLimit(config)).toThrow(
    `eslint/complexity max ${MAX_VERIFIABLE_COMPLEXITY_LIMIT + 1} exceeds the verifiable fixture limit ${MAX_VERIFIABLE_COMPLEXITY_LIMIT}`,
  );
});

function complexityFixture(branchCount: number) {
  const branches = Array.from(
    { length: branchCount },
    (_, index) => `  if (value === ${index}) return ${index};`,
  );
  return `export function choose(value: number) {\n${branches.join("\n")}\n  return value;\n}\n`;
}

function runOxlint(source: string) {
  const root = mkdtempSync(join(tmpdir(), "rill-complexity-"));
  const file = join(root, "fixture.ts");
  writeFileSync(file, source);
  try {
    return spawnSync(
      process.execPath,
      [join(ROOT, "node_modules/.bin/oxlint"), "-c", join(ROOT, ".oxlintrc.json"), file],
      { cwd: root, encoding: "utf8" },
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("complexity rule accepts a function at the configured limit", () => {
  const result = runOxlint(complexityFixture(complexityLimit - 1));
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);
  expect(result.stdout + result.stderr).not.toContain("eslint(complexity)");
});

test("complexity rule rejects a function above the configured limit", () => {
  const result = runOxlint(complexityFixture(complexityLimit));
  expect(result.error).toBeUndefined();
  expect(result.status).not.toBe(0);
  expect(result.stdout + result.stderr).toContain("eslint(complexity)");
});

test("Knip reports an unused source file with the repository config", () => {
  const root = mkdtempSync(join(tmpdir(), "rill-knip-"));
  const source = join(root, "src");
  mkdirSync(source);
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "fixture", type: "module" }));
  writeFileSync(join(root, "knip.json"), readFileSync(join(ROOT, "knip.json"), "utf8"));
  writeFileSync(join(source, "index.ts"), "export const used = true;\n");
  writeFileSync(join(source, "orphan.ts"), "export const orphan = true;\n");
  try {
    const result = spawnSync(process.execPath, [join(ROOT, "node_modules/.bin/knip")], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout + result.stderr).toContain("Unused files (1)");
    expect(result.stdout + result.stderr).toContain("src/orphan.ts");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("Oxlint rejects direct root and nested manifest access", () => {
  for (const source of [
    'import "../package.json";',
    'export * from "../../packages/unit/package.json";',
    'await import("./nested/package.json");',
    'require("./package.json");',
  ]) {
    const result = runOxlint(source);
    expect(result.status).toBe(1);
    expect(result.stdout + result.stderr).toMatch(/no-(restricted|require)-imports/);
  }
  expect(runOxlint('import "./data.json";').status).toBe(0);
});

import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import stripJsonComments from "strip-json-comments";

const ROOT = process.cwd();
const COMPLEXITY_RULE = "eslint/complexity";
// Every fixture branch raises the function's complexity by one above its
// baseline of 1, so a configured limit of N needs N - 1 branches. A limit
// beyond this bound cannot be verified by running the fixtures.
const MAX_VERIFIABLE_COMPLEXITY_LIMIT = 1000;

type ComplexityConfig = { rules: Record<string, [{ max?: unknown }, { max?: unknown }]> };

// Oxlint's measured configuration syntax includes `//`, `/* */` and `#` line
// comments plus trailing commas, while values remain strict JSON. Strip hash
// comments explicitly because strip-json-comments does not handle them, then
// let it handle the other forms. Regression cases verify each form against the
// pinned binary and confirm that `#` inside strings is preserved.
//
// Every comment form is recognized in one pass, and only the `#` ones are
// removed. Recognizing the others keeps a `#` inside a `//` or `/* */`
// comment, and a quote inside a `//` comment, from changing what is stripped.
// The remaining `//` and `/* */` comments are removed by the reader below.
const GATE_COMMENT = /"(?:\\.|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*/g;

function stripHashComments(text: string) {
  return text.replace(GATE_COMMENT, (match) => (match.startsWith("#") ? "" : match));
}

function parseGateConfig(text: string): unknown {
  return JSON.parse(stripJsonComments(stripHashComments(text), { trailingCommas: true }));
}

// The lookup is shape-safe: a severity-only rule, a rule without options and
// a missing rule each fail with the helper's own message instead of a
// TypeError from an unguarded property access.
function complexityRuleOptions(parsed: unknown) {
  const rules = (parsed as { rules?: Record<string, unknown> } | null | undefined)?.rules;
  const rule = rules?.[COMPLEXITY_RULE];
  if (rule === undefined) {
    throw new Error(`${COMPLEXITY_RULE} rule is missing from the gate configuration`);
  }
  const options = Array.isArray(rule) ? rule[1] : undefined;
  if (options === null || typeof options !== "object") {
    throw new Error(`${COMPLEXITY_RULE} rule must configure a max option`);
  }
  return options as { max?: unknown };
}

function readComplexityLimit(parsed: unknown) {
  const limit = complexityRuleOptions(parsed).max;
  if (limit === undefined) {
    throw new Error(`${COMPLEXITY_RULE} rule must configure a max option`);
  }
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit <= 0) {
    throw new Error(`${COMPLEXITY_RULE} max must be a positive finite integer`);
  }
  if (limit > MAX_VERIFIABLE_COMPLEXITY_LIMIT) {
    throw new Error(
      `${COMPLEXITY_RULE} max ${limit} exceeds the verifiable fixture limit ${MAX_VERIFIABLE_COMPLEXITY_LIMIT}`,
    );
  }
  return limit;
}

const complexityConfig = readFileSync(join(ROOT, ".oxlintrc.json"), "utf8");
const complexityLimit = readComplexityLimit(parseGateConfig(complexityConfig));

test.each([0, -1, 1.5, Number.POSITIVE_INFINITY, "10", null])(
  "complexity configuration rejects invalid max %p",
  (max) => {
    const config = parseGateConfig(complexityConfig) as ComplexityConfig;
    config.rules[COMPLEXITY_RULE][1].max = max;
    expect(() => readComplexityLimit(config)).toThrow(
      `${COMPLEXITY_RULE} max must be a positive finite integer`,
    );
  },
);

const INVALID_RULE_SHAPES: [string, unknown, string][] = [
  ["a missing rule", {}, `${COMPLEXITY_RULE} rule is missing from the gate configuration`],
  [
    "a severity-only rule",
    { rules: { [COMPLEXITY_RULE]: "error" } },
    `${COMPLEXITY_RULE} rule must configure a max option`,
  ],
  [
    "a rule without options",
    { rules: { [COMPLEXITY_RULE]: ["error"] } },
    `${COMPLEXITY_RULE} rule must configure a max option`,
  ],
  [
    "options without max",
    { rules: { [COMPLEXITY_RULE]: ["error", {}] } },
    `${COMPLEXITY_RULE} rule must configure a max option`,
  ],
];

test.each(INVALID_RULE_SHAPES)("complexity configuration rejects %s", (_label, config, message) => {
  expect(() => readComplexityLimit(config)).toThrow(message);
});

test("complexity configuration rejects a missing configuration", () => {
  expect(() => readComplexityLimit(null)).toThrow(
    `${COMPLEXITY_RULE} rule is missing from the gate configuration`,
  );
});

test("complexity configuration accepts the verifiable fixture limit", () => {
  const config = parseGateConfig(complexityConfig) as ComplexityConfig;
  config.rules[COMPLEXITY_RULE][1].max = MAX_VERIFIABLE_COMPLEXITY_LIMIT;
  expect(readComplexityLimit(config)).toBe(MAX_VERIFIABLE_COMPLEXITY_LIMIT);
});

test("complexity configuration rejects a limit beyond the verifiable fixture limit", () => {
  const config = parseGateConfig(complexityConfig) as ComplexityConfig;
  config.rules[COMPLEXITY_RULE][1].max = MAX_VERIFIABLE_COMPLEXITY_LIMIT + 1;
  expect(() => readComplexityLimit(config)).toThrow(
    `${COMPLEXITY_RULE} max ${MAX_VERIFIABLE_COMPLEXITY_LIMIT + 1} exceeds the verifiable fixture limit ${MAX_VERIFIABLE_COMPLEXITY_LIMIT}`,
  );
});

function complexityFixture(branchCount: number) {
  const branches = Array.from(
    { length: branchCount },
    (_, index) => `  if (value === ${index}) return ${index};`,
  );
  return `export function choose(value: number) {\n${branches.join("\n")}\n  return value;\n}\n`;
}

function runOxlint(source: string, configPath = join(ROOT, ".oxlintrc.json")) {
  const root = mkdtempSync(join(tmpdir(), "rill-complexity-"));
  const file = join(root, "fixture.ts");
  writeFileSync(file, source);
  try {
    return spawnSync(
      process.execPath,
      [join(ROOT, "node_modules/.bin/oxlint"), "-c", configPath, file],
      {
        cwd: root,
        encoding: "utf8",
      },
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

// The gate configuration the repository actually runs, rewritten with a
// smaller complexity limit and with JSONC syntax the pinned Oxlint accepts.
const JSONC_FIXTURE_LIMIT = 2;

function jsoncGateConfig(limit: number, comment: string | null, trailingComma: boolean) {
  const parsed = parseGateConfig(complexityConfig) as {
    rules: Record<string, unknown>;
  };
  const body = JSON.stringify(
    {
      ...parsed,
      rules: { ...parsed.rules, [COMPLEXITY_RULE]: ["error", { max: limit }] },
    },
    null,
    2,
  );
  const inner = body.slice(1, -1).replace(/^\n/, "").trimEnd();
  const head = comment === null ? "" : `  ${comment}\n`;
  return `{\n${head}${inner}${trailingComma ? "," : ""}\n}\n`;
}

// The reader and the gate must agree on the configuration they both read: the
// reader extracts the configured limit, and the pinned Oxlint accepts the same
// file and applies the rule to the same fixtures.
function assertGateConfigAgreement(text: string, limit: number) {
  expect(readComplexityLimit(parseGateConfig(text))).toBe(limit);

  const root = mkdtempSync(join(tmpdir(), "rill-complexity-jsonc-"));
  const configPath = join(root, ".oxlintrc.json");
  writeFileSync(configPath, text);
  try {
    const compliant = runOxlint(complexityFixture(limit - 1), configPath);
    expect(compliant.error).toBeUndefined();
    expect(compliant.status).toBe(0);
    expect(compliant.stdout + compliant.stderr).not.toContain("eslint(complexity)");

    const overLimit = runOxlint(complexityFixture(limit), configPath);
    expect(overLimit.error).toBeUndefined();
    expect(overLimit.status).not.toBe(0);
    expect(overLimit.stdout + overLimit.stderr).toContain("eslint(complexity)");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

// Every comment style and the trailing comma that the pinned Oxlint's
// configuration pass accepts must be readable here as well. The last two cases
// carry a `#` inside another comment and a quote inside a line comment, because
// both change what a reader that strips `#` comments has to recognize.
const JSONC_DIALECT_CASES: [string, string | null, boolean][] = [
  ["a line comment", "// Fixture: the gate configuration accepts JSONC comments.", false],
  ["a block comment", "/* Fixture: the gate configuration accepts JSONC comments. */", false],
  ["a hash comment", "# Fixture: the gate configuration accepts JSONC comments.", false],
  ["a trailing comma", null, true],
  ["a hash inside a block comment", "/* see issue #42 */", false],
  ["a hash after a quote in a line comment", '// a " b\n  # real hash', false],
];

test.each(JSONC_DIALECT_CASES)(
  "the gate reader and Oxlint agree on a configuration with %s",
  (_label, comment, trailingComma) => {
    assertGateConfigAgreement(
      jsoncGateConfig(JSONC_FIXTURE_LIMIT, comment, trailingComma),
      JSONC_FIXTURE_LIMIT,
    );
  },
);

test("the gate reader and Oxlint agree on a configuration with a hash in a string value", () => {
  const text = jsoncGateConfig(JSONC_FIXTURE_LIMIT, null, false).replace(
    /"\$schema": "[^"]*"/,
    '"$schema": "https://example.test/schema#v1"',
  );
  expect((parseGateConfig(text) as { $schema?: string }).$schema).toBe(
    "https://example.test/schema#v1",
  );
  assertGateConfigAgreement(text, JSONC_FIXTURE_LIMIT);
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

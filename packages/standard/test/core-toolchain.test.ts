import { expect, test } from "bun:test";
import { checkCoreToolchain, coreToolchainContract } from "../src/index";

const common = coreToolchainContract.common;
const profiles = coreToolchainContract.profiles;
const javascript = { runtime: "bun", packageManager: "bun", scriptRunner: "bun" } as const;

test("common core cannot be replaced by other tools and allows extensions", () => {
  expect(
    checkCoreToolchain({
      profiles: [],
      pins: { ...common, go: "1.25.0", "rust-toolchain": "nightly-2026-12-01" },
    }).required,
  ).toContain("bun");
  for (const name of ["bun", "just", "oxfmt", "@commitlint/cli"]) {
    const declared: Record<string, string> = { ...common, node: "24.0.0", prettier: "3.6.0" };
    delete declared[name];
    expect(() => checkCoreToolchain({ profiles: [], pins: declared })).toThrow(
      "Missing inherited core tool: " + name,
    );
  }
});

test("applicable typescript profile also requires the javascript core", () => {
  const evidence: {
    profiles: string[];
    pins: Record<string, string>;
    javascript: typeof javascript;
  } = {
    profiles: ["typescript"],
    javascript,
    pins: { ...common, ...profiles.javascript, ...profiles.typescript, vite: "7.0.0" },
  };
  expect(checkCoreToolchain(evidence).required).toContain("tsrs");
  expect(checkCoreToolchain(evidence).required).toContain("oxlint");
  delete evidence.pins.oxlint;
  expect(() => checkCoreToolchain(evidence)).toThrow("oxlint");
  expect(() => checkCoreToolchain({ profiles: ["unknown"], pins: common })).toThrow("Unknown");
  expect(() => checkCoreToolchain({ profiles: [], pins: common }, {}, ["typescript"])).toThrow(
    "Missing inherited core tool",
  );
});

test("same-tool pin changes require an explicit external compatibility override", () => {
  const evidence = { profiles: [], pins: { ...common, bun: "1.4.6" } };
  expect(() => checkCoreToolchain(evidence)).toThrow("Core tool pin differs: bun");
  expect(checkCoreToolchain(evidence, { bun: "1.4.6" }).required).toContain("bun");
  expect(() => checkCoreToolchain(evidence, { node: "24.0.0" })).toThrow("Unknown core");
  expect(() => checkCoreToolchain(evidence, { bun: "1.6.0-rc.1" })).toThrow();
});

test("specialized core profiles add requirements without forcing unrelated project frameworks", () => {
  const evidence = {
    profiles: ["python", "shell", "toml", "github-actions"],
    pins: {
      ...common,
      ...profiles.python,
      ...profiles.shell,
      ...profiles.toml,
      ...profiles["github-actions"],
      django: "5.2.0",
    },
  };
  const result = checkCoreToolchain(evidence);
  expect(result.required).toContain("ruff");
  expect(result.required).toContain("shellcheck");
  expect(result.required).toContain("tombi");
  expect(result.required).toContain("actionlint");
  expect(result.required).not.toContain("tsrs");
  expect(result.required).not.toContain("django");
});

test("JavaScript projects must use Bun in all three default roles", () => {
  const evidence = {
    profiles: ["javascript"],
    pins: { ...common, ...profiles.javascript, node: "24.0.0" },
  };
  expect(() => checkCoreToolchain(evidence)).toThrow("requires Bun");
  expect(() =>
    checkCoreToolchain({ ...evidence, javascript: { ...javascript, runtime: "node" } }),
  ).toThrow();
  expect(() =>
    checkCoreToolchain({ ...evidence, javascript: { ...javascript, packageManager: "npm" } }),
  ).toThrow();
  expect(() =>
    checkCoreToolchain({ ...evidence, javascript: { ...javascript, scriptRunner: "node" } }),
  ).toThrow();
  expect(checkCoreToolchain({ ...evidence, javascript }).required).toContain("bun");
});

test("consumer profiles and justified compatible pins do not replace core roles", () => {
  const input = {
    profiles: [],
    pins: { ...common, bun: "1.5.1", cad: "2026" },
    versionReasons: { bun: "Patch verified in consumer CI" },
  };
  expect(checkCoreToolchain(input, {}, ["drawing"], { drawing: ["cad"] }).required).toContain(
    "cad",
  );
  expect(() => checkCoreToolchain(input, {}, ["drawing"], { drawing: ["missing"] })).toThrow(
    "Missing project tool",
  );
  expect(() => checkCoreToolchain(input, { bun: "1.5.0" })).toThrow("pin differs");
  expect(() => checkCoreToolchain(input, {}, ["typescript"], { typescript: ["cad"] })).toThrow(
    "Missing inherited",
  );
});

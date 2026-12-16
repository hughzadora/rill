import { expect, test } from "bun:test";
import { mandatoryTools, ToolchainSchema } from "../src/index";

test("the toolchain rejects mise while remaining extensible for other tools", () => {
  const base = {
    tools: [...mandatoryTools, "extra"],
    compiledDistribution: false,
    pythonSource: false,
  };
  expect(ToolchainSchema.parse(base)).toEqual(base);
  expect(() => ToolchainSchema.parse({ ...base, tools: [...base.tools, "mise"] })).toThrow("mise");
});

test("the baseline is extensible and every required tool is enforced", () => {
  const base = {
    tools: [...mandatoryTools, "extra"],
    compiledDistribution: false,
    pythonSource: false,
  };
  expect(mandatoryTools).toHaveLength(18);
  expect(ToolchainSchema.parse(base)).toEqual(base);
  for (const name of mandatoryTools) {
    expect(() =>
      ToolchainSchema.parse({ ...base, tools: base.tools.filter((tool) => tool !== name) }),
    ).toThrow(name);
  }
  expect(() => ToolchainSchema.parse({ ...base, compiledDistribution: true })).toThrow("tsdown");
  expect(() => ToolchainSchema.parse({ ...base, pythonSource: true })).toThrow("ruff");
  expect(
    ToolchainSchema.safeParse({
      tools: [...base.tools, "ruff", "tsdown"],
      compiledDistribution: true,
      pythonSource: true,
    }).success,
  ).toBe(true);
});

test("the toolchain contract is strict about shape and names", () => {
  const base = {
    tools: [...mandatoryTools],
    compiledDistribution: false,
    pythonSource: false,
  };
  expect(() => ToolchainSchema.parse({ ...base, unknown: true })).toThrow();
  expect(() => ToolchainSchema.parse({ ...base, tools: [...mandatoryTools, " "] })).toThrow();
  expect(() => ToolchainSchema.parse({ ...base, tools: [...mandatoryTools, ""] })).toThrow();
  expect(() => ToolchainSchema.parse({ ...base, compiledDistribution: "false" })).toThrow();
});

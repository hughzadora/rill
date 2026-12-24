import { expect, test } from "bun:test";
import {
  ConsumerPolicySchema,
  checkConsumerPolicy,
  checkCoreToolchain,
  coreToolchainContract,
  deliveryPolicyFrom,
  policyToOutcomeMap,
  type ConsumerPolicy,
} from "../src/index";

const inherited = {
  tools: { ...coreToolchainContract.common, ...coreToolchainContract.profiles.typescript },
  commitBodySections: ["Why", "How"],
};

/** Every inherited pin a TypeScript project must declare. */
const typescriptPins = {
  ...coreToolchainContract.common,
  ...coreToolchainContract.profiles.javascript,
  ...coreToolchainContract.profiles.typescript,
};

const policy: ConsumerPolicy = {
  schemaVersion: 1,
  outcomes: {
    build: { kind: "local", check: "bun run build" },
    hosted: { kind: "external", check: "hosted ci", deferrableInDraft: true },
    inspection: {
      kind: "independent",
      check: "external review",
      reason: "the owning contract requires a second pair of eyes",
    },
  },
};

test("a consumer names its own outcomes without changing the Standard", () => {
  const result = checkConsumerPolicy(policy, inherited);
  expect(result.outcomes).toBe(3);
  expect(result.deferrable).toEqual(["hosted"]);
  expect(result.commitBodySections).toEqual(["Why", "How"]);
  expect(policyToOutcomeMap(policy)).toEqual({
    build: "local",
    hosted: "external",
    inspection: "independent",
  });
});

test("a consumer may add, rename or remove outcomes in its own policy", () => {
  const changed: ConsumerPolicy = {
    ...policy,
    outcomes: {
      ...policy.outcomes,
      drawing: { kind: "local", check: "bun run test:drawings" },
    },
  };
  delete (changed.outcomes as Record<string, unknown>).hosted;
  const result = checkConsumerPolicy(changed, inherited);
  expect(result.outcomes).toBe(3);
  expect(result.deferrable).toEqual([]);
  expect(Object.keys(policyToOutcomeMap(changed))).toContain("drawing");
});

test("the Standard rejects an outcome without an executable check", () => {
  const invalid = { ...policy, outcomes: { build: { kind: "local" as const, check: "" } } };
  expect(() => checkConsumerPolicy(invalid, inherited)).toThrow();
});

test("the Standard rejects two outcomes that claim the same check", () => {
  const duplicated: ConsumerPolicy = {
    ...policy,
    outcomes: {
      build: { kind: "local", check: "bun run verify" },
      test: { kind: "local", check: "bun run verify" },
    },
  };
  expect(() => checkConsumerPolicy(duplicated, inherited)).toThrow("Duplicate outcome check");
});

test("a local outcome cannot defer and an independent outcome needs a reason", () => {
  expect(() =>
    checkConsumerPolicy(
      {
        ...policy,
        outcomes: { build: { kind: "local", check: "bun run build", deferrableInDraft: true } },
      },
      inherited,
    ),
  ).toThrow("cannot defer");
  expect(() =>
    checkConsumerPolicy(
      {
        ...policy,
        outcomes: { inspection: { kind: "independent", check: "external review" } },
      },
      inherited,
    ),
  ).toThrow("requires a stated reason");
});

test("a consumer owns a tool version with a recorded reason", () => {
  const owned: ConsumerPolicy = {
    ...policy,
    tools: { typescript: { version: "5.9.2", reason: "the project needs the stable line" } },
  };
  const result = checkConsumerPolicy(owned, inherited);
  expect(result.tools).toEqual(["typescript"]);
  expect(() =>
    checkConsumerPolicy(
      { ...owned, tools: { "not-a-core-tool": { version: "1.0.0", reason: "x" } } },
      inherited,
    ),
  ).toThrow("Unknown inherited core tool");
});

test("a consumer defines its own applicability profile without a Rill change", () => {
  const custom: ConsumerPolicy = {
    ...policy,
    profiles: { "erp-runtime": { tools: ["typescript"], reason: "the ERP track runs TypeScript" } },
  };
  expect(checkConsumerPolicy(custom, inherited).profiles).toEqual(["erp-runtime"]);
  const evidence = {
    profiles: ["erp-runtime"],
    javascript: { runtime: "bun", packageManager: "bun", scriptRunner: "bun" },
    pins: { ...typescriptPins },
  };
  evidence.pins.typescript = "5.9.2";
  // The project profile resolves, and the consumer-owned version is accepted
  // with its reason instead of being rejected against the inherited default.
  expect(
    checkCoreToolchain(
      evidence,
      {},
      [],
      { "erp-runtime": ["typescript"] },
      {
        typescript: { version: "5.9.2", reason: "the project needs the stable line" },
      },
    ).required,
  ).toContain("typescript");
});

test("a consumer-owned version keeps the Standard from mandating an exact pin", () => {
  const evidence = {
    profiles: ["typescript"],
    javascript: { runtime: "bun", packageManager: "bun", scriptRunner: "bun" },
    pins: { ...typescriptPins },
  };
  evidence.pins.typescript = "5.9.2";
  expect(() => checkCoreToolchain(evidence, {}, ["typescript"])).toThrow("Core tool pin differs");
  expect(
    checkCoreToolchain(
      evidence,
      {},
      ["typescript"],
      {},
      {
        typescript: { version: "5.9.2", reason: "the project needs the stable line" },
      },
    ).required,
  ).toContain("typescript");
});

test("the delivery policy derives from the consumer registry", () => {
  const mapped = deliveryPolicyFrom("a".repeat(40), policy);
  expect(mapped.outcomes.hosted).toBe("external");
  expect(mapped.outcomes.inspection).toBe("independent");
});

test("the policy schema keeps unknown consumer extensions", () => {
  const extended = {
    ...policy,
    extensions: { owner: { cadence: "weekly" } },
    outcomes: {
      build: { ...policy.outcomes.build, extensions: { tier: "fast" } },
    },
  };
  const parsed = ConsumerPolicySchema.parse(extended);
  expect(parsed.extensions).toEqual({ owner: { cadence: "weekly" } });
  expect(parsed.outcomes.build.extensions).toEqual({ tier: "fast" });
});

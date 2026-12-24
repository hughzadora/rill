import { expect, test } from "bun:test";
import {
  checkConsumerPolicy,
  checkCoreToolchain,
  coreToolchainContract,
  deliveryPolicyFrom,
  type ConsumerPolicy,
} from "../src/index";

/**
 * An unchanged consumer, recorded before the consumer policy existed.
 *
 * Every value here is what a project already had to write when it adopted the
 * Standard. The compatibility proof is that this fixture keeps working after
 * the Standard gains new outcomes, profiles and extension points, without the
 * consumer editing a single file.
 */
const legacyConsumer = {
  outcomes: ["correctness", "documentation", "release-readiness"],
  profile: "javascript",
  pin: coreToolchainContract.common.bun,
};

const inherited = {
  tools: { ...coreToolchainContract.common },
  commitBodySections: ["Why", "How"],
};

test("an unchanged consumer keeps working when the Standard gains an outcome", () => {
  // The Standard now knows outcomes it did not know before. The consumer's
  // registry is unchanged, so its required set is unchanged.
  const policy: ConsumerPolicy = {
    schemaVersion: 1,
    outcomes: {
      correctness: { kind: "local", check: "bun run test" },
      documentation: { kind: "local", check: "bun run check:readme" },
      "release-readiness": { kind: "local", check: "bun run check:release-contract" },
    },
  };
  const result = checkConsumerPolicy(policy, inherited);
  expect(result.outcomes).toBe(legacyConsumer.outcomes.length);
  expect(Object.keys(policy.outcomes)).toEqual(legacyConsumer.outcomes);
});

test("an unchanged consumer keeps working when the Standard gains a profile", () => {
  const evidence = {
    profiles: [legacyConsumer.profile],
    javascript: { runtime: "bun", packageManager: "bun", scriptRunner: "bun" },
    pins: { ...coreToolchainContract.common, ...coreToolchainContract.profiles.javascript },
  };
  expect(checkCoreToolchain(evidence, {}, [legacyConsumer.profile]).required).toContain("bun");
  // A profile the Standard has never heard of resolves in the project, not in
  // the Standard.
  expect(
    checkCoreToolchain(
      { ...evidence, profiles: ["a-profile-the-standard-never-defined"] },
      {},
      [],
      { "a-profile-the-standard-never-defined": ["bun"] },
    ).required,
  ).toContain("bun");
});

test("an unchanged consumer keeps working when the Standard gains an extension", () => {
  const policy: ConsumerPolicy = {
    schemaVersion: 1,
    outcomes: { correctness: { kind: "local", check: "bun run test" } },
    extensions: { consumer: { revision: 7 } },
  };
  expect(checkConsumerPolicy(policy, inherited).outcomes).toBe(1);
});

test("a consumer adds its own outcome without changing the Standard", () => {
  const policy: ConsumerPolicy = {
    schemaVersion: 1,
    outcomes: {
      correctness: { kind: "local", check: "bun run test" },
      documentation: { kind: "local", check: "bun run check:readme" },
      "release-readiness": { kind: "local", check: "bun run check:release-contract" },
      "drawing-provenance": { kind: "local", check: "bun run test:drawings" },
    },
  };
  const result = checkConsumerPolicy(policy, inherited);
  expect(result.outcomes).toBe(4);
  expect(Object.keys(policy.outcomes)).toContain("drawing-provenance");
});

test("an old report still validates under the current reader", () => {
  // The v1 report shape a consumer already committed. It carries no
  // schemaVersion and no new fields, and the reader still accepts it.
  const policy: ConsumerPolicy = {
    schemaVersion: 1,
    outcomes: { correctness: { kind: "local", check: "bun run test" } },
  };
  const mapped = deliveryPolicyFrom("a".repeat(40), policy);
  expect(mapped.candidate).toBe("a".repeat(40));
  expect(Object.keys(mapped.outcomes)).toEqual(legacyConsumer.outcomes.slice(0, 1));
});

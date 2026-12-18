import { expect, test } from "bun:test";
import { OutcomeEvidenceSchema, StandardEvidenceSchema } from "../src/index";

const evidence = {
  candidate: "a1b2c3d4",
  outcomes: {
    correctness: {
      status: "enforced",
      implementation: "Project-native tests and type checks",
      verification: "The consumer repository's complete CI workflow",
      evidence: ["CI run 123", "test report"],
    },
    "consumer-defined-domain": {
      status: "not-applicable",
      implementation: "No domain-specific mechanism is required",
      verification: "Reviewed against the product scope",
      evidence: [],
    },
    accessibility: {
      status: "enforced",
      implementation: "The project's native accessibility checks",
      verification: "Keyboard and screen-reader journey checks",
      evidence: ["accessibility report"],
    },
  },
};

test("Standard validates generic evidence without prescribing tools or outcome names", () => {
  expect(StandardEvidenceSchema.parse(evidence)).toEqual(evidence);
  expect(OutcomeEvidenceSchema.parse(evidence.outcomes.correctness)).toEqual(
    evidence.outcomes.correctness,
  );
});

test("Standard accepts consumer-native implementations and arbitrary outcome keys", () => {
  const consumer = {
    candidate: "release-2026.12",
    outcomes: {
      "privacy-boundary": {
        status: "verified",
        implementation: "Native platform permissions",
        verification: "A denied cross-boundary read was observed",
        evidence: ["test:permission-denial"],
      },
    },
  };
  expect(StandardEvidenceSchema.parse(consumer)).toEqual(consumer);
});

test("Standard rejects incomplete evidence and malformed reports", () => {
  expect(() => StandardEvidenceSchema.parse({ candidate: "", outcomes: {} })).toThrow();
  expect(() =>
    StandardEvidenceSchema.parse({
      candidate: "sha",
      outcomes: { security: { status: "pass", implementation: "", verification: "done" } },
    }),
  ).toThrow();
  expect(() => StandardEvidenceSchema.parse({ ...evidence, unknown: true })).toThrow();
  expect(() =>
    StandardEvidenceSchema.parse({
      candidate: "sha",
      outcomes: { " ": evidence.outcomes.correctness },
    }),
  ).toThrow();
});

import { expect, test } from "bun:test";
import { checkEnvelope, DeliveryEnvelopeSchema } from "../src/index";

const candidate = "a".repeat(40);
const stale = "b".repeat(40);
const row = { candidate, status: "PASS" as const, evidence: ["run/1"] };
const policy = { candidate, outcomes: { build: "local" } } as const;
const report = { schemaVersion: 2 as const, candidate, outcomes: { build: row } };
test("solo acceptance needs no approval and extensions preserve existing inputs", () => {
  const extended = {
    ...report,
    extensions: { consumer: { revision: 3 } },
    outcomes: { ...report.outcomes, drawing: { ...row, extensions: { format: "svg" } } },
  };
  expect(DeliveryEnvelopeSchema.parse(extended)).toEqual(extended);
  expect(
    checkEnvelope(extended, { candidate, outcomes: { ...policy.outcomes, drawing: "local" } })
      .required,
  ).toBe(2);
  expect(checkEnvelope(report, policy).accepted).toBe(true);
  expect(checkEnvelope(report, policy, "draft").accepted).toBe(false);
  expect(() => checkEnvelope({ ...report, schemaVersion: 3 }, policy)).toThrow("Migrate");
  expect(() => checkEnvelope(extended, policy)).toThrow("Outcome set");
  expect(() => checkEnvelope(report, { candidate, outcomes: { other: "local" } })).toThrow(
    "Missing outcome",
  );
  expect(() => checkEnvelope(report, { ...policy, candidate: stale })).toThrow("Stale candidate");
  expect(() =>
    checkEnvelope({ ...report, outcomes: { build: { ...row, candidate: stale } } }, policy),
  ).toThrow("Stale outcome");
  expect(() =>
    checkEnvelope({ ...report, outcomes: { build: { ...row, evidence: [] } } }, policy),
  ).toThrow();
});
test("only trusted external declarations defer custom checks and only in draft", () => {
  const settings = { candidate, outcomes: { build: "local", supplier: "external" } } as const;
  const input = { ...report, outcomes: { build: row, supplier: { ...row, status: "UNVERIFIED" } } };
  expect(checkEnvelope(input, settings, "draft")).toEqual({
    pending: ["supplier"],
    accepted: false,
    required: 2,
    passed: 1,
  });
  expect(() => checkEnvelope(input, settings)).toThrow("blocked: supplier");
  expect(() =>
    checkEnvelope(input, { candidate, outcomes: { build: "local", supplier: "local" } }, "draft"),
  ).toThrow("blocked: supplier");
  for (const status of ["FAIL", "BLOCKED"])
    expect(() =>
      checkEnvelope(
        { ...input, outcomes: { build: row, supplier: { ...row, status } } },
        settings,
        "draft",
      ),
    ).toThrow("blocked: supplier");
});
test("a self-reported pass cannot supply independent approval", () => {
  const settings = { candidate, outcomes: { inspection: "independent" } } as const;
  const review = {
    kind: "independent",
    candidate,
    author: "writer",
    reviewer: "reader",
    source: "review/1",
    verdict: "PASS",
  };
  const input = {
    ...report,
    outcomes: { inspection: { ...row, evidence: ["review/1"], extensions: { review } } },
  };
  expect(() => checkEnvelope(input, settings)).toThrow();
  const gate = (patch: object) =>
    checkEnvelope(
      input,
      settings,
      "acceptance",
      new Map([["inspection", { ...review, ...patch }]]),
    );
  for (const patch of [
    { candidate: stale },
    { reviewer: "WRITER" },
    { source: "fake" },
    { kind: "Advisor" },
    { verdict: "DISMISSED" },
  ])
    expect(() => gate(patch)).toThrow();
  expect(gate({}).accepted).toBe(true);
});

import { expect, test } from "bun:test";
import {
  CommitPolicySchema,
  checkDeliveryGate,
  commitlintConfig,
  coreToolchainContract,
  DocumentationContractSchema,
  OutcomeEvidenceSchema,
  StandardEvidenceSchema,
  type StandardEvidence,
} from "../src/index";

const evidence: StandardEvidence = {
  candidate: "a1b2c3d4",
  contract: {
    coreToolchain: { profiles: [], pins: { ...coreToolchainContract.common } },
    commitPolicy: {
      style: "conventional-commits",
      configPath: "commitlint.config.mjs",
      requiredBodySections: ["Why", "How"],
      hookEnforcement: "lefthook commit-msg",
      hostedEnforcement: "GitHub CI",
    },
    documentation: {
      readme: "README.md",
      aboutHeading: "About",
      acknowledgmentsHeading: "Acknowledgments",
      repositoryIndex: "INDEX.md",
      authoritativeDocs: ["docs/design.md"],
      languageMirrors: [],
      tableOfContents: "required",
      formatChecks: ["rumdl", "oxfmt"],
      linkChecks: ["rumdl"],
    },
    metrics: {
      startedAt: "2026-12-21T00:00:00.000Z",
      completedAt: "2026-12-21T01:00:00.000Z",
      elapsedMinutes: 60,
      ownerInterventions: 0,
      retryCount: 1,
      reworkCount: 0,
      qualityChecks: { required: 10, passed: 10, failed: 0, skipped: 0 },
      acceptedFeatures: 1,
      maintenanceBurden: "low",
    },
  },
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
  const consumer: StandardEvidence = {
    candidate: "release-2026.12",
    contract: evidence.contract,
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
  expect(() =>
    StandardEvidenceSchema.parse({ candidate: "", contract: evidence.contract, outcomes: {} }),
  ).toThrow();
  expect(() =>
    StandardEvidenceSchema.parse({
      candidate: "sha",
      contract: evidence.contract,
      outcomes: { security: { status: "pass", implementation: "", verification: "done" } },
    }),
  ).toThrow();
  expect(() => StandardEvidenceSchema.parse({ ...evidence, unknown: true })).toThrow();
  expect(() =>
    StandardEvidenceSchema.parse({
      candidate: "sha",
      contract: evidence.contract,
      outcomes: { " ": evidence.outcomes.correctness },
    }),
  ).toThrow();
});

test("Standard validates the distributed commit and documentation contracts", () => {
  expect(
    CommitPolicySchema.parse({
      style: "conventional-commits",
      configPath: "commitlint.config.mjs",
      requiredBodySections: ["Why", "How"],
      hookEnforcement: "lefthook commit-msg",
      hostedEnforcement: "GitHub CI",
    }),
  ).toBeTruthy();
  expect(
    DocumentationContractSchema.parse({
      readme: "README.md",
      aboutHeading: "About",
      acknowledgmentsHeading: "Acknowledgments",
      repositoryIndex: "INDEX.md",
      authoritativeDocs: ["docs/design.md"],
      languageMirrors: ["README.zh-CN.md"],
      tableOfContents: "required",
      formatChecks: ["rumdl", "oxfmt"],
      linkChecks: ["rumdl"],
    }),
  ).toBeTruthy();
});

test("distributed commitlint policy rejects missing sections", () => {
  type Rule = (commit: { raw: string }) => [boolean, string];
  const plugins = commitlintConfig.plugins as Array<{ rules: Record<string, Rule> }>;
  const rule = plugins[0].rules["body-sections"];
  expect(rule({ raw: "feat: invalid\n\nNo sections\n" })[0]).toBe(false);
  expect(rule({ raw: "feat: valid\n\nWhy: reason\n\nHow: change\n" })[0]).toBe(true);
});

test("draft transport cannot certify acceptance or defer local failures", () => {
  const row = { ...evidence.outcomes.correctness, status: "PASS" };
  const report = {
    ...evidence,
    outcomes: {
      "core-toolchain": { ...row },
      local: row,
      "independent-review": { ...row, status: "UNVERIFIED" },
    },
  };
  report.contract = structuredClone(evidence.contract);
  const totals = (report.contract.metrics.qualityChecks = {
    required: 3,
    passed: 2,
    failed: 0,
    skipped: 1,
  });
  const required = Object.keys(report.outcomes);
  expect(checkDeliveryGate(report, required, "draft").accepted).toBe(false);
  expect(() => checkDeliveryGate(report, required)).toThrow();
  expect(() => checkDeliveryGate(report, [...required, "missing"], "draft")).toThrow();
  const review = report.outcomes["independent-review"];
  review.status = "BLOCKED";
  expect(() => checkDeliveryGate(report, required, "draft")).toThrow();
  review.status = "PASS";
  row.status = "UNVERIFIED";
  expect(() => checkDeliveryGate(report, required, "draft")).toThrow();
  row.status = "PASS";
  expect(() => checkDeliveryGate(report, required)).toThrow();
  totals.passed = 3;
  totals.skipped = 0;
  expect(checkDeliveryGate(report, required).accepted).toBe(true);
  expect(() => checkDeliveryGate(report, required, "acceptance", {}, ["typescript"])).toThrow(
    "Missing inherited core tool",
  );
  const missingCoreOutcome = structuredClone(report);
  delete (missingCoreOutcome.outcomes as Record<string, unknown>)["core-toolchain"];
  expect(() => checkDeliveryGate(missingCoreOutcome, ["local"])).toThrow(
    "Missing required outcomes",
  );
  const missingTool = structuredClone(report);
  delete missingTool.contract.coreToolchain.pins.bun;
  expect(() => checkDeliveryGate(missingTool, required, "draft")).toThrow(
    "Missing inherited core tool",
  );
  row.evidence = [];
  expect(() => checkDeliveryGate(report, required)).toThrow();
});

test("documentation contract rejects omitted presentation sections or link checks", () => {
  const doc = evidence.contract.documentation;
  expect(() => DocumentationContractSchema.parse({ ...doc, aboutHeading: "" })).toThrow();
  expect(() =>
    DocumentationContractSchema.parse({ ...doc, acknowledgmentsHeading: undefined }),
  ).toThrow();
  expect(() => DocumentationContractSchema.parse({ ...doc, linkChecks: [] })).toThrow();
  expect(() =>
    DocumentationContractSchema.parse({ ...doc, acknowledgmentsHeading: doc.aboutHeading }),
  ).toThrow();
});

test("delivery burden distinguishes unknown from observed zero and preserves legacy reports", () => {
  const parsed = StandardEvidenceSchema.parse(evidence);
  const metrics = parsed.contract.metrics;
  expect(metrics.routineResumePrompts).toBeUndefined();
  const observed = {
    ...metrics,
    ownerInterventions: null,
    elapsedMinutes: null,
    routineResumePrompts: 0,
    blockingInterruptions: 3,
    productIntentDecisions: 1,
    waitingMinutes: null,
  };
  parsed.contract.metrics = observed;
  expect(StandardEvidenceSchema.parse(parsed).contract.metrics).toEqual(observed);
  for (const key of [
    "routineResumePrompts",
    "blockingInterruptions",
    "productIntentDecisions",
    "waitingMinutes",
  ]) {
    expect(
      StandardEvidenceSchema.safeParse({
        ...parsed,
        contract: { ...parsed.contract, metrics: { ...observed, [key]: -1 } },
      }).success,
    ).toBe(false);
  }
});

test("resume drops obsolete blockers only after current required rows pass", () => {
  const report = structuredClone(evidence);
  report.outcomes = {
    correctness: report.outcomes.correctness,
    "core-toolchain": { ...report.outcomes.correctness, status: "PASS" },
  };
  const required = Object.keys(report.outcomes);
  const totals = report.contract.metrics.qualityChecks;
  totals.required = required.length;
  totals.passed = required.length;
  const local = report.outcomes.correctness;
  local.status = "BLOCKED";
  totals.passed--;
  totals.skipped++;
  expect(() => checkDeliveryGate(report, required)).toThrow("Unverified or blocked: correctness");
  local.status = "PASS";
  totals.passed++;
  totals.skipped--;
  expect(checkDeliveryGate(report, required)).toEqual({ accepted: true, pending: [] });
  totals.required++;
  expect(() => checkDeliveryGate(report, required)).toThrow("Invalid gate totals");
});

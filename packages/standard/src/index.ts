export {
  DeliveryEnvelopeSchema,
  checkEnvelope,
  deliveryPolicyFrom,
  type DeliveryPolicy,
  type DeliveryEnvelope,
} from "./envelope";
import { z } from "zod";
import { checkCoreToolchain, CoreToolchainEvidenceSchema } from "./core-toolchain";

export {
  checkConsumerPolicy,
  policyToOutcomeMap,
  ConsumerPolicySchema,
  OutcomeKindSchema,
  OutcomePolicySchema,
  ProfilePolicySchema,
  ToolPinPolicySchema,
  type ConsumerPolicy,
  type OutcomeKind,
  type OutcomePolicy,
  type ProfilePolicy,
  type ToolPinPolicy,
} from "./policy";

export {
  checkCoreToolchain,
  coreToolchainContract,
  CoreToolchainContractSchema,
  CoreToolchainEvidenceSchema,
  type CoreToolchainEvidence,
} from "./core-toolchain";

export {
  checkRebuildGate,
  RebuildEvidenceSchema,
  type RebuildEvidence,
  type RebuildScope,
} from "./rebuild";

export const OutcomeEvidenceSchema = z.strictObject({
  status: z.string().trim().min(1),
  implementation: z.string().trim().min(1),
  verification: z.string().trim().min(1),
  evidence: z.array(z.string().trim().min(1)).default([]),
});

export const DocumentationContractSchema = z
  .strictObject({
    readme: z.string().trim().min(1),
    aboutHeading: z.string().trim().min(1),
    acknowledgmentsHeading: z.string().trim().min(1),
    repositoryIndex: z.string().trim().min(1).nullable(),
    authoritativeDocs: z.array(z.string().trim().min(1)).min(1),
    languageMirrors: z.array(z.string().trim().min(1)).default([]),
    tableOfContents: z.enum(["required", "recommended", "not-applicable"]),
    formatChecks: z.array(z.string().trim().min(1)).min(1),
    linkChecks: z.array(z.string().trim().min(1)).min(1),
  })
  .refine((value) => value.aboutHeading !== value.acknowledgmentsHeading, {
    message: "About and Acknowledgments must be separate sections",
    path: ["acknowledgmentsHeading"],
  });

export const CommitPolicySchema = z.strictObject({
  style: z.literal("conventional-commits"),
  configPath: z.string().trim().min(1),
  requiredBodySections: z.tuple([z.literal("Why"), z.literal("How")]),
  hookEnforcement: z.string().trim().min(1),
  hostedEnforcement: z.string().trim().min(1),
});

export const DeliveryMetricsSchema = z.strictObject({
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
  elapsedMinutes: z.number().int().nonnegative().nullable(),
  ownerInterventions: z.number().int().nonnegative().nullable(),
  routineResumePrompts: z.number().int().nonnegative().nullish(),
  blockingInterruptions: z.number().int().nonnegative().nullish(),
  productIntentDecisions: z.number().int().nonnegative().nullish(),
  waitingMinutes: z.number().int().nonnegative().nullish(),
  retryCount: z.number().int().nonnegative(),
  reworkCount: z.number().int().nonnegative(),
  qualityChecks: z.strictObject({
    required: z.number().int().positive(),
    passed: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
  }),
  acceptedFeatures: z.number().int().nonnegative(),
  maintenanceBurden: z.enum(["low", "medium", "high", "unknown"]),
});

export const StandardContractSchema = z.strictObject({
  coreToolchain: CoreToolchainEvidenceSchema,
  commitPolicy: CommitPolicySchema,
  documentation: DocumentationContractSchema,
  metrics: DeliveryMetricsSchema,
});

export const StandardEvidenceSchema = z
  .strictObject({
    candidate: z.string().trim().min(1),
    contract: StandardContractSchema,
    outcomes: z.record(z.string().trim().min(1), OutcomeEvidenceSchema),
  })
  .refine((value) => Object.keys(value.outcomes).length > 0, {
    message: "At least one outcome evidence record is required",
    path: ["outcomes"],
  });

const gitTrailer =
  /^(?:Refs|Closes|Fixes|Resolves|Signed-off-by|Co-authored-by|Reviewed-by):\s*\S/i;

function hasBodySection(raw: string, name: string): boolean {
  const lines = raw.split(/\r?\n/).slice(1);
  const paragraphStart = lines.findIndex((line) => /^\S/.test(line));
  const paragraphs = lines.slice(paragraphStart);
  const trailerStart = paragraphs.findIndex((line) => gitTrailer.test(line));
  const body = paragraphs.slice(0, trailerStart < 0 ? undefined : trailerStart);
  const index = body.findIndex((line) => line.startsWith(`${name}:`));
  if (index < 0) return false;
  const nextSection = body.findIndex(
    (line, lineIndex) => lineIndex > index && /^[A-Za-z][A-Za-z -]*:/.test(line),
  );
  const section = body.slice(index, nextSection < 0 ? undefined : nextSection);
  return section.some((line, lineIndex) => {
    const content = (lineIndex === 0 ? line.slice(name.length + 1) : line).trim();
    return content && !content.startsWith("#");
  });
}

export const commitlintConfig: Record<string, unknown> = {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "body-sections": (commit: { raw?: string }) => {
          const raw = commit.raw ?? "";
          const valid = hasBodySection(raw, "Why") && hasBodySection(raw, "How");
          return [valid, "commit body must contain non-empty Why: and How: sections"];
        },
      },
    },
  ],
  rules: {
    "body-sections": [2, "always"],
  },
} as const;

export type OutcomeEvidence = z.infer<typeof OutcomeEvidenceSchema>;
export type StandardEvidence = z.infer<typeof StandardEvidenceSchema>;
export type DocumentationContract = z.infer<typeof DocumentationContractSchema>;
export type CommitPolicy = z.infer<typeof CommitPolicySchema>;
export type DeliveryMetrics = z.infer<typeof DeliveryMetricsSchema>;
export type StandardContract = z.infer<typeof StandardContractSchema>;

/**
 * Draft transport may await external evidence. Acceptance always fails closed.
 *
 * `deferrableRows` names the rows a consumer may leave unverified while a
 * draft travels. The default keeps the historical names for N-1 consumers; a
 * consumer with its own policy supplies its own names so no Rill edit is
 * needed to add or rename one.
 */
export function checkDeliveryGate(
  input: unknown,
  required: readonly string[],
  stage: "draft" | "acceptance" = "acceptance",
  approvedCoreVersionOverrides: unknown = {},
  nativeCoreProfiles: readonly string[] = [],
  deferrableRows: readonly string[] = [
    "external-plugin-delivery",
    "independent-review",
    "hosted-ci",
  ],
) {
  const report = StandardEvidenceSchema.parse(input);
  validateGateRequirements(report, required, approvedCoreVersionOverrides, nativeCoreProfiles);
  const rows = Object.entries(report.outcomes);
  const pending = rows.filter(([, row]) => row.status !== "PASS").map(([key]) => key);
  const totals = report.contract.metrics.qualityChecks;
  if (
    totals.required !== rows.length ||
    totals.passed !== rows.length - pending.length ||
    totals.skipped !== pending.length ||
    totals.failed !== 0
  )
    throw new Error("Invalid gate totals");
  validateRows(rows, stage, deferrableRows);
  return { pending, accepted: stage === "acceptance" && pending.length === 0 };
}

function validateGateRequirements(
  report: StandardEvidence,
  required: readonly string[],
  overrides: unknown,
  nativeProfiles: readonly string[],
) {
  checkCoreToolchain(report.contract.coreToolchain, overrides, nativeProfiles);
  if (
    !required.length ||
    [...required, "core-toolchain"].some((key) => !Object.hasOwn(report.outcomes, key))
  )
    throw new Error("Missing required outcomes");
}

function validateRows(
  rows: [string, OutcomeEvidence][],
  stage: string,
  deferrableRows: readonly string[],
) {
  for (const [key, row] of rows) {
    if (!row.evidence.length) throw new Error("Missing evidence: " + key);
    if (row.status === "PASS") continue;
    if (stage !== "draft" || row.status !== "UNVERIFIED" || !deferrableRows.includes(key))
      throw new Error("Unverified or blocked: " + key);
  }
}

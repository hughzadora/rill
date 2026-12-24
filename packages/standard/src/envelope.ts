import { z } from "zod";
import { policyToOutcomeMap, type ConsumerPolicy } from "./policy";

const text = z.string().trim().min(1);
const keyName = z
  .string()
  .min(1)
  .refine((value) => value === value.trim() && value !== "__proto__");
const identity = z.string().regex(/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/);
const extensions = z.record(keyName, z.unknown()).optional();
const row = z.strictObject({
  candidate: identity,
  status: z.enum(["PASS", "UNVERIFIED", "FAIL", "BLOCKED"]),
  evidence: z.array(text).min(1),
  extensions,
});
export const DeliveryEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(2, {
    error: "Unsupported schema major. Migrate with the installed Standard documentation.",
  }),
  candidate: identity,
  outcomes: z.record(keyName, row),
  extensions,
});

export type DeliveryEnvelope = z.infer<typeof DeliveryEnvelopeSchema>;

// This input belongs to the trusted caller, never to the submitted report.
const policySchema = z.strictObject({
  candidate: identity,
  outcomes: z.record(keyName, z.enum(["local", "external", "independent"])),
});
export type DeliveryPolicy = z.infer<typeof policySchema>;
const reviewSchema = z.strictObject({
  candidate: identity,
  author: text,
  reviewer: text,
  source: text,
  kind: z.literal("independent"),
  verdict: z.literal("PASS"),
});
function checkReview(candidate: string, evidence: string[], input: unknown) {
  const review = reviewSchema.parse(input);
  if (
    review.candidate !== candidate ||
    review.author.toLowerCase() === review.reviewer.toLowerCase() ||
    !evidence.includes(review.source)
  )
    throw new Error("Independent review does not match candidate, reviewer or evidence");
}

/**
 * Build the trusted outcome map from a consumer-owned policy.
 *
 * The policy names each required outcome once and says how it is proven. The
 * Standard derives the map instead of prescribing a name list, so a project
 * adds or removes an outcome without changing Rill.
 */
export function deliveryPolicyFrom(candidate: string, policy: ConsumerPolicy): DeliveryPolicy {
  return { candidate, outcomes: policyToOutcomeMap(policy) };
}

/** Supply independently verified native decisions separately from untrusted evidence. */
export function checkEnvelope(
  input: unknown,
  policy: DeliveryPolicy,
  stage: "draft" | "acceptance" = "acceptance",
  verifiedReviews: ReadonlyMap<string, unknown> = new Map(),
) {
  const report = DeliveryEnvelopeSchema.parse(input);
  const expected = policySchema.parse(policy);
  const keys = checkIdentity(report, expected);
  const pending: string[] = [];
  for (const key of keys) {
    if (!Object.hasOwn(report.outcomes, key)) throw new Error("Missing outcome: " + key);
    const result = report.outcomes[key];
    if (result.candidate !== expected.candidate) throw new Error("Stale outcome: " + key);
    const kind = expected.outcomes[key];
    if (isPending(result, kind, stage, key)) pending.push(key);
    else if (kind === "independent")
      checkReview(expected.candidate, result.evidence, verifiedReviews.get(key));
  }
  return {
    accepted: stage === "acceptance",
    pending,
    required: keys.length,
    passed: keys.length - pending.length,
  };
}

function isPending(
  result: DeliveryEnvelope["outcomes"][string],
  kind: string,
  stage: string,
  key: string,
) {
  if (result.status === "PASS") return false;
  if (stage !== "draft" || kind === "local" || result.status !== "UNVERIFIED")
    throw new Error("Unverified or blocked: " + key);
  return true;
}

function checkIdentity(report: DeliveryEnvelope, expected: DeliveryPolicy) {
  const keys = Object.keys(expected.outcomes);
  if (!keys.length) throw new Error("Empty policy");
  if (report.candidate !== expected.candidate) throw new Error("Stale candidate");
  if (keys.length !== Object.keys(report.outcomes).length) throw new Error("Outcome set differs");
  return keys;
}

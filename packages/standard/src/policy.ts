import { z } from "zod";

/**
 * Consumer-owned policy.
 *
 * Every choice a project legitimately owns lives here rather than in the
 * Standard: which outcomes the project must prove, which of them may await
 * external evidence in draft, which applicability profiles apply, which tool
 * versions the project uses and why, and which commit body sections the
 * project requires.
 *
 * The Standard validates identity, presence and justification. It never
 * prescribes an outcome name, an outcome count, a profile name, a deferrable
 * row name or an exact upstream version.
 */

const text = z.string().trim().min(1);
const keyName = z
  .string()
  .min(1)
  .refine((value) => value === value.trim() && value !== "__proto__");
const extensions = z.record(keyName, z.unknown()).optional();

/** How a required outcome is proven. */
export const OutcomeKindSchema = z.enum(["local", "external", "independent"]);
export type OutcomeKind = z.infer<typeof OutcomeKindSchema>;

/**
 * One required outcome in the consumer's own registry.
 *
 * `check` names the executable verification that proves the outcome. It is
 * recorded so the mapping between an outcome and its evidence stays reviewable
 * and so a consumer can prove coverage mechanically.
 */
export const OutcomePolicySchema = z.strictObject({
  kind: OutcomeKindSchema,
  check: text,
  deferrableInDraft: z.boolean().optional(),
  reason: text.optional(),
  extensions,
});
export type OutcomePolicy = z.infer<typeof OutcomePolicySchema>;

/** A tool version the project uses, with the reason for the choice. */
export const ToolPinPolicySchema = z.strictObject({
  version: z.string().trim().min(1),
  reason: text,
});
export type ToolPinPolicy = z.infer<typeof ToolPinPolicySchema>;

/** A project-defined applicability profile naming the tools it governs. */
export const ProfilePolicySchema = z.strictObject({
  tools: z.array(text).min(1),
  reason: text.optional(),
  extensions,
});
export type ProfilePolicy = z.infer<typeof ProfilePolicySchema>;

export const ConsumerPolicySchema = z.strictObject({
  schemaVersion: z.literal(1),
  /** Outcomes the project must prove before a candidate is accepted. */
  outcomes: z.record(keyName, OutcomePolicySchema),
  /** Profiles the project applies. A project may define its own. */
  profiles: z.record(keyName, ProfilePolicySchema).optional(),
  /** Tools whose version the project chose, with the reason for the choice. */
  tools: z.record(keyName, ToolPinPolicySchema).optional(),
  /** Commit body sections the project requires. */
  commitBodySections: z.array(text).min(1).optional(),
  extensions,
});
export type ConsumerPolicy = z.infer<typeof ConsumerPolicySchema>;

/**
 * Validate a consumer policy against the Standard's own defaults.
 *
 * The Standard contributes the inherited core identities it requires and the
 * commit sections it recommends. The consumer may override the version of an
 * inherited tool when it records a reason; it may not replace a tool's
 * identity, drop an inherited tool, or leave an outcome without an executable
 * check.
 */
export function checkConsumerPolicy(
  input: unknown,
  inherited: {
    tools: Readonly<Record<string, string>>;
    commitBodySections: readonly string[];
  },
) {
  const policy = ConsumerPolicySchema.parse(input);
  const names = Object.keys(policy.outcomes);
  if (!names.length) throw new Error("A consumer policy requires at least one outcome");
  checkOutcomes(policy, names);
  const tools = checkTools(policy, inherited);
  const profiles = checkProfiles(policy, inherited);
  const commitBodySections = policy.commitBodySections ?? [...inherited.commitBodySections];
  return {
    outcomes: names.length,
    tools: Object.keys(tools).sort(),
    profiles: Object.keys(profiles).sort(),
    commitBodySections,
    deferrable: names.filter((name) => policy.outcomes[name].deferrableInDraft).sort(),
  };
}

function checkOutcomes(policy: ConsumerPolicy, names: readonly string[]) {
  const checks = new Set<string>();
  for (const name of names) {
    const outcome = policy.outcomes[name];
    if (checks.has(outcome.check)) throw new Error("Duplicate outcome check: " + outcome.check);
    checks.add(outcome.check);
    // Only an outcome that genuinely awaits another party may defer, and its
    // kind must say so. A local outcome always runs before transport.
    if (outcome.deferrableInDraft && outcome.kind === "local")
      throw new Error("A local outcome cannot defer in draft: " + name);
    if (outcome.kind === "independent" && !outcome.reason)
      throw new Error("An independent outcome requires a stated reason: " + name);
  }
}

function checkTools(
  policy: ConsumerPolicy,
  inherited: { tools: Readonly<Record<string, string>> },
) {
  const tools: Record<string, ToolPinPolicy> = {};
  for (const [name, entry] of Object.entries(policy.tools ?? {})) {
    if (!Object.hasOwn(inherited.tools, name))
      throw new Error("Unknown inherited core tool: " + name);
    tools[name] = entry;
  }
  return tools;
}

function checkProfiles(
  policy: ConsumerPolicy,
  inherited: { tools: Readonly<Record<string, string>> },
) {
  const profiles = policy.profiles ?? {};
  for (const profile of Object.values(profiles)) {
    for (const tool of profile.tools)
      if (!Object.hasOwn(inherited.tools, tool))
        throw new Error("Unknown inherited core tool: " + tool);
  }
  return profiles;
}

/**
 * The outcome registry a delivery gate compares against.
 *
 * The registry stays outside the submitted report, so a candidate cannot widen
 * or narrow its own required set.
 */
export function policyToOutcomeMap(policy: ConsumerPolicy) {
  const map: Record<string, OutcomeKind> = {};
  for (const [name, outcome] of Object.entries(policy.outcomes)) map[name] = outcome.kind;
  return map;
}

import { z } from "zod";
import projection from "../core-toolchain.json";

const exactVersion = z.string().regex(/^\d+\.\d+\.\d+$/);
const pins = z.record(z.string().min(1), exactVersion);
const profileNames = z.array(z.string().min(1));

export const CoreToolchainContractSchema = z.strictObject({
  common: pins,
  profiles: z.record(z.string().min(1), pins),
  integrity: z.record(z.string().min(1), z.string().regex(/^[a-f0-9]{64}$/)),
});
const canonical = CoreToolchainContractSchema.parse(projection);
export const coreToolchainContract = structuredClone(canonical);

export const CoreToolchainEvidenceSchema = z.strictObject({
  profiles: profileNames,
  versionReasons: z.record(z.string().min(1), z.string().trim().min(1)).optional(),
  javascript: z
    .strictObject({
      runtime: z.literal("bun"),
      packageManager: z.literal("bun"),
      scriptRunner: z.literal("bun"),
    })
    .optional(),
  pins: z.record(z.string().min(1), z.string().trim().min(1)),
});

export type CoreToolchainEvidence = z.infer<typeof CoreToolchainEvidenceSchema>;

/**
 * Validate the inherited, applicable tool identities and default pins. Extra
 * tools are permitted. A consumer reason or a legacy external override may
 * change the same tool's version, never its identity. Native checks establish
 * actual installation, execution and feature applicability.
 *
 * `versionPolicy` records the versions the consumer owns. A tool it names may
 * use any version when it states its reason. The inherited default is
 * guidance, not a mandate, so an upstream release does not force a Standard
 * release or a consumer edit.
 */
export function checkCoreToolchain(
  input: unknown,
  approvedVersionOverrides: unknown = {},
  nativeProfiles: readonly string[] = [],
  projectProfiles: Readonly<Record<string, readonly string[]>> = {},
  versionPolicy: Readonly<Record<string, { version: string; reason: string }>> = {},
) {
  const evidence = CoreToolchainEvidenceSchema.parse(input);
  const overrides = pins.parse(approvedVersionOverrides);
  const active = [...evidence.profiles, ...nativeProfiles];
  const expected = requiredPins(active, projectProfiles, evidence.pins);
  for (const [name, version] of Object.entries(overrides)) {
    if (!Object.hasOwn(expected, name)) throw new Error("Unknown core version override: " + name);
    expected[name] = version;
  }
  validateVersions(expected, evidence, overrides, versionPolicy);
  if (Object.hasOwn(expected, "oxlint") && !evidence.javascript)
    throw new Error(
      "JavaScript/TypeScript requires Bun runtime, package manager and script runner",
    );
  return { required: Object.keys(expected).sort() };
}

function validateVersions(
  expected: Record<string, string>,
  evidence: CoreToolchainEvidence,
  overrides: Record<string, string>,
  versionPolicy: Readonly<Record<string, { version: string; reason: string }>>,
) {
  for (const [name, version] of Object.entries(expected)) {
    if (!Object.hasOwn(evidence.pins, name))
      throw new Error("Missing inherited core tool: " + name);
    if (evidence.pins[name] === version) continue;
    // A consumer-owned version wins when it states its reason. The inherited
    // default is guidance, not a mandate, so an upstream release does not
    // force a Standard release or a consumer edit.
    const owned = versionPolicy[name];
    if (owned && owned.reason.trim().length) continue;
    if (
      Object.hasOwn(overrides, name) ||
      !Object.hasOwn(evidence.versionReasons ?? {}, name) ||
      !exactVersion.safeParse(evidence.pins[name]).success
    )
      throw new Error("Core tool pin differs: " + name + " (expected " + version + ")");
  }
}

function requiredPins(
  profiles: readonly string[],
  project: Readonly<Record<string, readonly string[]>>,
  declared: Record<string, string>,
) {
  const active = new Set(profiles);
  if (
    ["typescript", "javascript-package", "javascript-workspaces"].some((name) => active.has(name))
  )
    active.add("javascript");
  const expected = { ...canonical.common };
  const extra = projectPins(active, project, declared);
  for (const name of active) {
    // A profile the project defines is the project's own concern. The
    // Standard contributes its inherited tools and requires nothing else, so
    // a new platform or project type never needs a Rill change.
    if (Object.hasOwn(project, name)) continue;
    if (!Object.hasOwn(canonical.profiles, name))
      throw new Error("Unknown core applicability profile: " + name);
    Object.assign(expected, canonical.profiles[name]);
  }
  return { ...extra, ...expected };
}

function projectPins(
  active: Set<string>,
  project: Readonly<Record<string, readonly string[]>>,
  declared: Record<string, string>,
) {
  const tools = new Map<string, string>();
  for (const profile of active) {
    if (!Object.hasOwn(project, profile)) continue;
    for (const tool of z.array(z.string().trim().min(1)).min(1).parse(project[profile])) {
      if (!Object.hasOwn(declared, tool)) throw new Error("Missing project tool: " + tool);
      tools.set(tool, declared[tool]);
    }
  }
  return Object.fromEntries(tools);
}

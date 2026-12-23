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
 * tools are permitted. An explicitly approved compatible version override may
 * change the same tool's version, never its identity. Native checks establish
 * actual installation, execution and feature applicability.
 */
export function checkCoreToolchain(
  input: unknown,
  approvedVersionOverrides: unknown = {},
  nativeProfiles: readonly string[] = [],
) {
  const evidence = CoreToolchainEvidenceSchema.parse(input);
  const overrides = pins.parse(approvedVersionOverrides);
  const expected = requiredPins([...evidence.profiles, ...nativeProfiles]);
  for (const [name, version] of Object.entries(overrides)) {
    if (!Object.hasOwn(expected, name)) throw new Error("Unknown core version override: " + name);
    expected[name] = version;
  }
  for (const [name, version] of Object.entries(expected)) {
    if (!Object.hasOwn(evidence.pins, name))
      throw new Error("Missing inherited core tool: " + name);
    if (evidence.pins[name] !== version)
      throw new Error("Core tool pin differs: " + name + " (expected " + version + ")");
  }
  if (Object.hasOwn(expected, "oxlint") && !evidence.javascript)
    throw new Error(
      "JavaScript/TypeScript requires Bun runtime, package manager and script runner",
    );
  return { required: Object.keys(expected).sort() };
}

function requiredPins(profiles: readonly string[]) {
  const active = new Set(profiles);
  if (
    ["typescript", "javascript-package", "javascript-workspaces"].some((name) => active.has(name))
  )
    active.add("javascript");
  const expected = { ...canonical.common };
  for (const name of active) {
    if (!Object.hasOwn(canonical.profiles, name))
      throw new Error("Unknown core applicability profile: " + name);
    Object.assign(expected, canonical.profiles[name]);
  }
  return expected;
}

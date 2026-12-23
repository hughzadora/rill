import { z } from "zod";

const oid = z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/);
const path = z.string().min(1);
const tree = z.strictObject({ commit: oid, files: z.record(path, oid) });
const rationale = z.string().trim().min(1);
const disposition = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("remove"), rationale }),
  z.strictObject({ action: z.literal("replace"), rationale, targets: z.array(path).min(1) }),
  z.strictObject({ action: z.literal("retain"), rationale }),
]);

export const RebuildEvidenceSchema = z.strictObject({
  baseline: oid,
  candidate: oid,
  artifacts: z.record(path, disposition),
});

export type RebuildEvidence = z.infer<typeof RebuildEvidenceSchema>;
type Tree = z.infer<typeof tree>;
type Disposition = z.infer<typeof disposition>;
export type RebuildScope =
  | { kind: "whole-product" }
  | { kind: "subsystem"; paths: readonly string[] };

/**
 * Compare independent native Git snapshots and an approved scope with the report.
 * This proves inventory coverage and exact-blob retirement, not semantic rewrites,
 * native test execution, authorization, or truthfulness of the provided inputs.
 */
export function checkRebuildGate(
  input: unknown,
  baselineInput: unknown,
  candidateInput: unknown,
  scope: RebuildScope,
  permittedRetentions: readonly string[] = [],
) {
  const report = RebuildEvidenceSchema.parse(input);
  const baseline = tree.parse(baselineInput);
  const candidate = tree.parse(candidateInput);
  if (report.baseline !== baseline.commit || report.candidate !== candidate.commit)
    throw new Error("Stale rebuild evidence");
  const scopedPaths = scope.kind === "whole-product" ? Object.keys(baseline.files) : scope.paths;
  validateCoverage(report, baseline, scopedPaths, permittedRetentions);
  const retired = new Set<string>();
  for (const [oldPath, row] of Object.entries(report.artifacts)) {
    validateDisposition(oldPath, row, baseline, candidate, permittedRetentions);
    if (row.action !== "retain") retired.add(baseline.files[oldPath]);
  }
  if (!retired.size) throw new Error("No legacy artifact retired");
  verifyNoLegacyCopies(report, baseline, candidate, retired);
  return { covered: scopedPaths.length, retiredBlobs: retired.size };
}

function verifyNoLegacyCopies(
  report: RebuildEvidence,
  baseline: Tree,
  candidate: Tree,
  retired: ReadonlySet<string>,
) {
  for (const [newPath, blob] of Object.entries(candidate.files)) {
    if (!retired.has(blob)) continue;
    const row = Object.hasOwn(report.artifacts, newPath) ? report.artifacts[newPath] : undefined;
    const allowed = baseline.files[newPath] === blob && (!row || row.action === "retain");
    if (!allowed) throw new Error("Legacy blob survives in candidate: " + newPath);
  }
}

function validateCoverage(
  report: RebuildEvidence,
  baseline: Tree,
  scope: readonly string[],
  retentions: readonly string[],
) {
  const paths = new Set(scope);
  if (!paths.size || paths.size !== scope.length) throw new Error("Invalid rebuild scope");
  if (retentions.some((entry) => !paths.has(entry))) throw new Error("Retention outside scope");
  for (const entry of paths) {
    if (!Object.hasOwn(baseline.files, entry) || !Object.hasOwn(report.artifacts, entry))
      throw new Error("Missing baseline artifact: " + entry);
  }
  if (Object.keys(report.artifacts).some((entry) => !paths.has(entry)))
    throw new Error("Unapproved rebuild artifact");
}

function validateDisposition(
  oldPath: string,
  row: Disposition,
  baseline: Tree,
  candidate: Tree,
  retentions: readonly string[],
) {
  const exists = Object.hasOwn(candidate.files, oldPath);
  if (row.action === "retain") {
    if (!retentions.includes(oldPath) || !exists)
      throw new Error("Unapproved or missing retained artifact: " + oldPath);
    return;
  }
  if (row.action === "remove") {
    if (exists) throw new Error("Retired path survives: " + oldPath);
    return;
  }
  verifyReplacement(oldPath, row.targets, baseline, candidate, exists);
}

function verifyReplacement(
  oldPath: string,
  targets: readonly string[],
  baseline: Tree,
  candidate: Tree,
  exists: boolean,
) {
  if (exists && !targets.includes(oldPath))
    throw new Error("Obsolete replacement path survives: " + oldPath);
  for (const target of targets) {
    if (!Object.hasOwn(candidate.files, target)) throw new Error("Replacement missing: " + target);
    if (
      candidate.files[target] === baseline.files[oldPath] ||
      candidate.files[target] === baseline.files[target]
    )
      throw new Error("Replacement is unchanged: " + target);
  }
}

import { z } from "zod";

/**
 * A generic evidence record for one project-defined engineering outcome.
 * Outcome names and implementation tools are deliberately open-ended: each
 * consumer maps the Rill quality floor to its own native stack and gates.
 */
export const OutcomeEvidenceSchema = z.strictObject({
  status: z.string().trim().min(1),
  implementation: z.string().trim().min(1),
  verification: z.string().trim().min(1),
  evidence: z.array(z.string().trim().min(1)).default([]),
});

/**
 * Validates the shape of a candidate's evidence report. It does not decide
 * which outcomes apply, install tools, run checks, or prove CI enforcement.
 */
export const StandardEvidenceSchema = z
  .strictObject({
    candidate: z.string().trim().min(1),
    outcomes: z.record(z.string().trim().min(1), OutcomeEvidenceSchema),
  })
  .refine((value) => Object.keys(value.outcomes).length > 0, {
    message: "At least one outcome evidence record is required",
    path: ["outcomes"],
  });

export type OutcomeEvidence = z.infer<typeof OutcomeEvidenceSchema>;
export type StandardEvidence = z.infer<typeof StandardEvidenceSchema>;

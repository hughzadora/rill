/**
 * Publish the staged releases from the plan, in plan order, from the job that
 * holds `contents: write`. It reads the plan rather than recomputing the
 * sequence, so it cannot publish a candidate the staged side refused, and it
 * never rebuilds source. Each release is read back before the next candidate.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const planFile = process.env.RELEASE_PLAN;
if (!planFile) throw new Error("RELEASE_PLAN is required");
const repository = process.env.GITHUB_REPOSITORY;
if (!repository) throw new Error("GITHUB_REPOSITORY is required");
const { plan, staged }: { plan: Array<{ version: string; commit: string }>; staged: string[] } =
  JSON.parse(readFileSync(planFile, "utf8"));
if (plan.length !== staged.length) throw new Error("Release plan and staged assets disagree");

for (const [index, candidate] of plan.entries())
  process.stdout.write(
    execFileSync(
      process.execPath,
      [
        join(process.cwd(), "scripts/publish-release.ts"),
        "run",
        candidate.commit,
        candidate.version,
        staged[index]!,
      ],
      { encoding: "utf8" },
    ),
  );
console.log(`Published ${plan.length} release(s)`);

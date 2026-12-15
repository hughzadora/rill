/**
 * Stage every unpublished release candidate for the trusted main tip.
 *
 * This is the unprivileged half of publication. It runs without a
 * `contents: write` token, so the checked-out source it packages can never
 * reach the credential that publishes. It recomputes the candidate list from
 * the immutable baseline, requires a successful exact-SHA `verify` check for
 * each candidate, stops at the first one that lacks it, and writes an ordered
 * plan the privileged publisher consumes.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decide, localExpectations, planPublish, type Release } from "./release-reconcile";
import { sequence } from "./release-sequence";

const [mainTip] = process.argv.slice(2);
if (!mainTip || !/^[0-9a-f]{40}$/.test(mainTip))
  throw new Error("Usage: release-stage.ts <40-hex-main-tip>");
const repository = process.env.GITHUB_REPOSITORY;
if (!repository) throw new Error("GITHUB_REPOSITORY is required");
const workspace = process.env.RUNNER_TEMP ?? tmpdir();
const gh = (args: string[]) => execFileSync("gh", args, { encoding: "utf8" }).trim();

/** A successful `verify` check on the exact SHA is the only accepted proof. */
function verified(commit: string): boolean {
  const runs = gh([
    "api",
    `/repos/${repository}/actions/runs?head_sha=${commit}&event=push&status=success`,
    "--jq",
    `.workflow_runs[] | select(.name == "ci" and .head_branch == "main" and .head_repository.full_name == "${repository}") | .id`,
  ]);
  if (!runs) return false;
  for (const id of runs.split("\n")) {
    const conclusion = gh([
      "api",
      `/repos/${repository}/actions/runs/${id}/jobs`,
      "--jq",
      '[.jobs[] | select(.name == "verify") | .conclusion] | if length == 1 then .[0] else "multiple" end',
    ]);
    if (conclusion === "success") return true;
  }
  return false;
}

function releaseOf(tag: string): Release | null {
  const body = gh([
    "api",
    `/repos/${repository}/releases?per_page=100`,
    "--jq",
    `[.[] | select(.tag_name == "${tag}")] | if length > 1 then error("ambiguous ${tag}") else .[0] // null end`,
  ]);
  const release = JSON.parse(body) as Release | null;
  if (!release) return null;
  if (release.tag_name !== tag || typeof release.target_commitish !== "string")
    throw new Error(`Release ${tag} has no usable target`);
  return release;
}

const root = process.cwd();
const plan: Array<{ version: string; commit: string }> = [];
const staged: string[] = [];
for (const candidate of sequence(root, mainTip)) {
  const release = releaseOf(candidate.tag);
  const intent = planPublish(candidate, release);
  console.log(`${candidate.tag} ${candidate.commit} ${intent.action}`);
  if (intent.action === "fail")
    throw new Error(`Release conflict for ${candidate.tag}: ${intent.reason}`);
  if (intent.action === "skip") continue;
  // Publication follows verification of the exact candidate, so a pending or
  // failed predecessor stops the run rather than being skipped over.
  if (!verified(candidate.commit))
    throw new Error(`No successful exact-SHA verification for ${candidate.commit}`);
  const directory = join(workspace, `release-${candidate.version}`);
  mkdirSync(directory, { recursive: true });
  execFileSync(process.execPath, [
    join(root, "scripts/package-release.ts"),
    candidate.commit,
    directory,
    candidate.version,
  ]);
  // The staged copy is checked against the same native state the publisher
  // reads, so a conflict fails here instead of in the privileged job.
  const decision = decide({
    candidate,
    observed: { tagCommit: release?.target_commitish ?? null, release },
    expectations: localExpectations(directory),
  });
  if (decision.action === "block")
    throw new Error(`Release conflict for ${candidate.tag}: ${decision.reason}`);
  if (decision.action === "verify-published") continue;
  plan.push({ version: candidate.version, commit: candidate.commit });
  staged.push(directory);
}
if (plan.length)
  writeFileSync(
    join(workspace, "release-plan.json"),
    JSON.stringify({ plan, staged }, null, 2) + "\n",
  );
console.log(`Staged ${plan.length} release(s)`);

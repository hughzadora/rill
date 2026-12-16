import { execFileSync } from "node:child_process";
import {
  decide,
  expectationsFromManifest,
  planPublish,
  PROVENANCE_ASSET,
  type Release,
} from "./release-reconcile";
import { sequence, type Candidate } from "../src/release-sequence";

const repository = process.env.GITHUB_REPOSITORY;
const gh = (args: string[]) =>
  execFileSync("gh", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }).trim();

function verified(commit: string): boolean {
  const runs = gh([
    "api",
    `/repos/${repository}/actions/workflows/ci.yml/runs?head_sha=${commit}&event=push&branch=main&per_page=1`,
    "--jq",
    `.workflow_runs[] | select(.conclusion == "success" and .head_sha == "${commit}" and .head_branch == "main" and .head_repository.full_name == "${repository}") | .id`,
  ]);
  if (runs) return successfulJob(runs, "verify");
  const recovery = gh([
    "api",
    "--paginate",
    `/repos/${repository}/actions/workflows/ci.yml/runs?event=workflow_dispatch&branch=main&status=success&per_page=100`,
    "--jq",
    `.workflow_runs[] | select(.head_repository.full_name == "${repository}") | .id`,
  ]);
  return recovery.split("\n").some((id) => id !== "" && successfulJob(id, `recover ${commit}`));
}

function successfulJob(id: string, name: string) {
  return (
    gh([
      "api",
      `/repos/${repository}/actions/runs/${id}/jobs`,
      "--jq",
      `[.jobs[] | select(.name == "${name}") | .conclusion] | if length == 1 then .[0] else "multiple" end`,
    ]) === "success"
  );
}

function checkPublished(candidate: Candidate, release: Release) {
  const tagCommit = execFileSync("git", ["rev-parse", `refs/tags/${candidate.tag}^{commit}`], {
    encoding: "utf8",
  }).trim();
  const asset = release.assets.find((item) => item.name === PROVENANCE_ASSET);
  if (!asset) throw new Error(`Missing provenance for ${candidate.tag}`);
  const bytes = execFileSync("gh", [
    "api",
    "-H",
    "Accept: application/octet-stream",
    `/repos/${repository}/releases/assets/${asset.id}`,
  ]);
  const manifest = expectationsFromManifest(bytes, candidate);
  const decision = decide({ candidate, observed: { tagCommit, release }, expectations: manifest });
  if (decision.action !== "verify-published")
    throw new Error(`Invalid published release ${candidate.tag}`);
}

export function pending(
  history: Candidate[],
  releases: Release[],
  check: typeof checkPublished,
  success: typeof verified,
) {
  const remaining: Candidate[] = [];
  for (const candidate of history) {
    const matches = releases.filter((item) => item.tag_name === candidate.tag);
    if (matches.length > 1) throw new Error(`Duplicate releases for ${candidate.tag}`);
    const release = matches[0] ?? null;
    const intent = planPublish(candidate, release);
    if (intent.action === "fail") throw new Error(`Release conflict: ${intent.reason}`);
    if (intent.action === "skip") {
      if (remaining.length) throw new Error("Gap in release sequence");
      check(candidate, release!);
    } else remaining.push(candidate);
  }
  const ready: Candidate[] = [];
  for (const candidate of remaining) {
    if (!success(candidate.commit)) break;
    ready.push(candidate);
  }
  return ready;
}

export function candidates(tip: string) {
  if (!repository) throw new Error("GITHUB_REPOSITORY is required");
  const history = sequence(process.cwd(), tip);
  const releases = (
    JSON.parse(
      gh(["api", "--paginate", "--slurp", `/repos/${repository}/releases?per_page=100`]),
    ) as Release[][]
  ).flat();
  const published = releases.filter((item) => !item.draft);
  if (published.some((item) => !history.some((entry) => entry.tag === item.tag_name)))
    throw new Error("Unexpected published version");
  const ready = pending(history, releases, checkPublished, verified);
  if (
    published.length &&
    gh(["api", `/repos/${repository}/releases/latest`, "--jq", ".tag_name"]) !==
      history[published.length - 1]!.tag
  )
    throw new Error("Unexpected latest release");
  return ready;
}

if (import.meta.main) {
  const tip = process.argv[2];
  if (!tip) throw new Error("Expected main tip");
  console.log(JSON.stringify(candidates(tip)));
}

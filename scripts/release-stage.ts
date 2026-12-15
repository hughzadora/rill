import { execFileSync } from "node:child_process";
import { join } from "node:path";
import {
  decide,
  expectationsFromManifest,
  planPublish,
  PROVENANCE_ASSET,
  verifyLocal,
  type Release,
} from "./release-reconcile";
import { sequence, type Candidate } from "./release-sequence";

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
  const expectedSizes = Object.fromEntries(release.assets.map((item) => [item.name, item.size]));
  expectedSizes[PROVENANCE_ASSET] = bytes.length;
  const decision = decide({
    candidate,
    observed: { tagCommit, release },
    expectations: { ...manifest, expectedSizes },
  });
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
  const [tip, root] = process.argv.slice(2);
  if (!tip || !root) throw new Error("Expected main tip and staging directory");
  for (const candidate of candidates(tip)) {
    const directory = join(root, candidate.version);
    execFileSync(
      process.execPath,
      ["scripts/package-release.ts", candidate.commit, directory, candidate.version],
      { stdio: "inherit" },
    );
    verifyLocal(directory, candidate);
  }
}

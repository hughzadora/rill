import { execFileSync } from "node:child_process";
import { RELEASE_VERSION_PATTERN } from "./project-schema";

/** The immutable source snapshot the release line starts from. */
export const BASELINE_TAG = "v0.1.0";

/** A full lowercase Git commit id, the only identity accepted for a candidate. */
export const COMMIT = /^[0-9a-f]{40}$/;
/** The only release line this baseline publishes. */
export const VERSION = RELEASE_VERSION_PATTERN;

export type Candidate = { version: string; commit: string; tag: string };

export function versionOf(sequence: number): string {
  if (!Number.isSafeInteger(sequence) || sequence < 1)
    throw new Error(`Invalid release sequence: ${sequence}`);
  return `0.1.${sequence}`;
}

/**
 * Accepted merges are the first-parent commits after the immutable baseline.
 * Squash-only delivery makes one merge exactly one commit, so the first-parent
 * distance is the release sequence. Documentation and dependency merges count.
 */
export function pendingCommits(gitDir: string, mainTip: string): string[] {
  if (!COMMIT.test(mainTip)) throw new Error(`Invalid main tip: ${mainTip}`);
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", gitDir, ...args], { encoding: "utf8" }).trim();
  const baseline = git("rev-parse", "--verify", `${BASELINE_TAG}^{commit}`);
  if (!COMMIT.test(baseline)) throw new Error(`Invalid baseline: ${baseline}`);
  execFileSync("git", ["-C", gitDir, "merge-base", "--is-ancestor", baseline, mainTip], {
    stdio: "ignore",
  });
  const list = git("rev-list", "--reverse", "--first-parent", `${baseline}..${mainTip}`);
  return list === "" ? [] : list.split("\n");
}

/** Read one Git value without silently accepting an absent required ref. */
function gitValue(gitDir: string, ...args: string[]) {
  return execFileSync("git", ["-C", gitDir, ...args], { encoding: "utf8" }).trim();
}

function optionalGitValue(gitDir: string, ...args: string[]) {
  try {
    return gitValue(gitDir, ...args);
  } catch {
    return "";
  }
}

function isAncestor(gitDir: string, ancestor: string, descendant: string) {
  try {
    execFileSync("git", ["-C", gitDir, "merge-base", "--is-ancestor", ancestor, descendant], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function currentSourceVersion(gitDir: string, head: string) {
  return sequence(gitDir, head).at(-1)?.version ?? "0.1.0";
}

function nextSourceVersion(gitDir: string, main: string) {
  return versionOf(sequence(gitDir, main).length + 1);
}

function taskBranchVersion(gitDir: string, main: string, head: string) {
  if (!isAncestor(gitDir, main, head))
    throw new Error("Task branch is stale against origin/main; update it before syncing metadata");
  return nextSourceVersion(gitDir, main);
}

function detachedSourceVersion(gitDir: string, main: string, head: string) {
  if (head === main || isAncestor(gitDir, head, main)) return currentSourceVersion(gitDir, head);
  if (isAncestor(gitDir, main, head)) return nextSourceVersion(gitDir, main);
  throw new Error("Detached HEAD diverges from origin/main; cannot derive source plugin version");
}

/**
 * The plugin manifests checked into source are generated projections of the
 * release line. On main they describe the current accepted commit; on a task
 * branch they describe the next squash merge after the current origin/main.
 * A stale branch fails closed until it is updated from the current main tip.
 */
export function sourceVersion(gitDir: string): string {
  const head = gitValue(gitDir, "rev-parse", "--verify", "HEAD");
  const branch = optionalGitValue(gitDir, "symbolic-ref", "--quiet", "--short", "HEAD");
  const main = optionalGitValue(gitDir, "rev-parse", "--verify", "refs/remotes/origin/main");

  if (branch === "main") {
    if (main && main !== head)
      throw new Error("Local main must match origin/main before deriving source metadata");
    return currentSourceVersion(gitDir, head);
  }
  if (!main) {
    if (branch) throw new Error("origin/main is required to derive the next source plugin version");
    return currentSourceVersion(gitDir, head);
  }
  return branch ? taskBranchVersion(gitDir, main, head) : detachedSourceVersion(gitDir, main, head);
}

/** The complete ordered candidate list for a main tip, including published ones. */
export function sequence(gitDir: string, mainTip: string): Candidate[] {
  return pendingCommits(gitDir, mainTip).map((commit, index) => {
    const version = versionOf(index + 1);
    return { version, commit, tag: `v${version}` };
  });
}

if (import.meta.main) {
  const [mainTip] = process.argv.slice(2);
  if (!mainTip) {
    console.error("Usage: release-sequence.ts <main-tip-sha>");
    process.exit(2);
  }
  console.log(JSON.stringify(sequence(process.cwd(), mainTip)));
}

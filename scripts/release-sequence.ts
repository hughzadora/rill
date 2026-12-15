import { execFileSync } from "node:child_process";

/** The immutable source snapshot the release line starts from. */
export const BASELINE_TAG = "v0.1.0";

/** A full lowercase Git commit id, the only identity accepted for a candidate. */
export const COMMIT = /^[0-9a-f]{40}$/;
/** The only release line this baseline publishes. */
export const VERSION = /^0\.1\.[1-9][0-9]*$/;

export type Candidate = { version: string; commit: string; tag: string };

export function versionOf(sequence: number): string {
  if (!Number.isSafeInteger(sequence) || sequence < 1)
    throw new Error(`Invalid release sequence: ${sequence}`);
  return `0.1.${sequence}`;
}

export function sequenceOf(version: string): number {
  if (!VERSION.test(version)) throw new Error(`Invalid release version: ${version}`);
  return Number(version.slice("0.1.".length));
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

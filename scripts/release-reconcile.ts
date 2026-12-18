import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COMMIT, VERSION, type Candidate } from "../src/release-sequence";
import { pluginRoot } from "../src/layout";
import { marketplaceManifestInputSchema } from "../src/project-schema";

export type { Candidate };

export type Asset = {
  id: number;
  name: string;
  state: string;
  size: number;
  digest: string | null;
};

export type Release = {
  id: number;
  upload_url: string;
  tag_name: string;
  target_commitish: string;
  draft: boolean;
  prerelease: boolean;
  immutable: boolean;
  assets: Asset[];
};

export type ReleaseState = {
  /** The commit the tag resolves to, or `null` when the tag does not exist. */
  tagCommit: string | null;
  release: Release | null;
};

/** What a candidate must publish, derived from local provenance and bytes. */
export type Expectations = {
  assetNames: readonly string[];
  expectedSha256: Readonly<Record<string, string>>;
  expectedSizes: Readonly<Record<string, number>>;
};

export type Decision =
  | { action: "verify-published"; candidate: Candidate }
  | {
      action: "publish";
      candidate: Candidate;
      /** Assets still to upload; all of them for a new release. */
      missing: readonly string[];
      /** Whether the tag ref must be claimed before the release is created. */
      claimTag: boolean;
    }
  | { action: "block"; reason: string };

export const PROVENANCE_ASSET = "provenance.json";

function validCandidate(candidate: Candidate): boolean {
  return (
    VERSION.test(candidate.version) &&
    COMMIT.test(candidate.commit) &&
    candidate.tag === `v${candidate.version}`
  );
}

function identityMatches(candidate: Candidate, observed: ReleaseState): boolean {
  const release = observed.release!;
  return (
    release.tag_name === candidate.tag &&
    release.target_commitish === candidate.commit &&
    observed.tagCommit === candidate.commit &&
    !release.prerelease
  );
}

/** Any asset that is not exactly the expected file blocks the release. */
function conflictingAsset(assets: readonly Asset[], expected: Expectations): string | null {
  if (new Set(assets.map((asset) => asset.name)).size !== assets.length) return "duplicate asset";
  for (const asset of assets) {
    if (!expected.assetNames.includes(asset.name)) return `unexpected asset ${asset.name}`;
    if (asset.state !== "uploaded") return `asset is not uploaded: ${asset.name}`;
    if (asset.size !== expected.expectedSizes[asset.name])
      return `asset size mismatch: ${asset.name}`;
    const digest = asset.digest;
    if (digest !== `sha256:${expected.expectedSha256[asset.name]}`)
      return `asset digest mismatch: ${asset.name}`;
  }
  return null;
}

/**
 * Reconcile one candidate from observed native state. Every mismatch fails
 * closed. Matching published state is a no-op, so a rerun neither overwrites a
 * release nor regresses `latest`.
 */
export function decide(input: {
  candidate: Candidate;
  observed: ReleaseState;
  expectations: Expectations;
}): Decision {
  const { candidate, observed, expectations } = input;
  if (!validCandidate(candidate))
    return { action: "block", reason: "candidate identity is invalid" };
  if (!observed.release) {
    if (observed.tagCommit === null || observed.tagCommit === candidate.commit)
      return {
        action: "publish",
        candidate,
        missing: expectations.assetNames,
        claimTag: observed.tagCommit === null,
      };
    return { action: "block", reason: `tag ${candidate.tag} targets another commit` };
  }
  if (!identityMatches(candidate, observed))
    return { action: "block", reason: "release tag, target or pre-release flag does not match" };
  const conflict = conflictingAsset(observed.release.assets, expectations);
  if (conflict) return { action: "block", reason: conflict };
  const missing = expectations.assetNames.filter(
    (name) => !observed.release!.assets.some((asset) => asset.name === name),
  );
  if (!observed.release.draft) {
    if (missing.length) return { action: "block", reason: "published release is missing assets" };
    if (!observed.release.immutable)
      return { action: "block", reason: "published release is not immutable" };
    return { action: "verify-published", candidate };
  }
  return { action: "publish", candidate, missing, claimTag: false };
}

/**
 * The intent the unprivileged side needs: does this candidate have publication
 * work at all. It reads no expectations, so it never stages a candidate that
 * the native state already satisfies, and it fails closed on a conflict.
 */
export function planPublish(
  candidate: Candidate,
  release: Release | null,
): { action: "publish" | "skip" | "fail"; reason?: string } {
  if (!validCandidate(candidate))
    return { action: "fail", reason: "candidate identity is invalid" };
  if (!release) return { action: "publish" };
  if (release.tag_name !== candidate.tag || release.target_commitish !== candidate.commit)
    return { action: "fail", reason: "release tag or target does not match candidate" };
  if (release.prerelease) return { action: "fail", reason: "release is a pre-release" };
  if (!release.draft) {
    if (release.immutable) return { action: "skip" };
    return { action: "fail", reason: "published release is not immutable" };
  }
  return { action: "publish" };
}

function requiredNames(version: string) {
  return [`rill-${version}.tgz`, `rill-standard-${version}.tgz`, "SHA256SUMS"];
}

const pluginArchive = "rill-plugin.zip";

type Provenance = {
  commit: string;
  version: string;
  tree: string;
  preview?: boolean;
  assets: Array<{ name: string; sha256: string; size: number }>;
};

function hasCodexPlugin(commit: string) {
  try {
    execFileSync("git", ["cat-file", "-e", `${commit}:${pluginRoot}/.codex-plugin/plugin.json`], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function hasArchiveMarketplace(commit: string) {
  let bytes: string;
  try {
    bytes = execFileSync("git", ["show", `${commit}:.claude-plugin/marketplace.json`], {
      encoding: "utf8",
    });
  } catch {
    return false;
  }
  const marketplace = marketplaceManifestInputSchema.parse(JSON.parse(bytes));
  const source = marketplace.plugins[0].source;
  return typeof source === "object" && source.source === "archive";
}

/**
 * The plugin ZIP predates Codex. Historical archive-source releases already
 * contain it; current repository-source releases retain it as a snapshot.
 */
export function expectsPluginArchive(commit: string) {
  return hasArchiveMarketplace(commit) || hasCodexPlugin(commit);
}

function matchesAssets(data: Provenance, expected: Pick<Candidate, "commit" | "version">) {
  const required = requiredNames(expected.version);
  const names = data.assets.map((asset) => asset.name);
  const expectedNames = expectsPluginArchive(expected.commit)
    ? [...required.slice(0, 2), pluginArchive, required[2]!]
    : required;
  return (
    expectedNames.length === names.length && expectedNames.every((name) => names.includes(name))
  );
}

function validAssets(data: Provenance) {
  return data.assets.every(
    (asset) =>
      Object.keys(asset).every((key) => ["name", "sha256", "size"].includes(key)) &&
      Number.isSafeInteger(asset.size) &&
      asset.size > 0 &&
      /^[a-f0-9]{64}$/.test(asset.sha256),
  );
}

export function expectationsFromManifest(
  bytes: Buffer,
  expected: Pick<Candidate, "commit" | "version">,
) {
  const data = JSON.parse(bytes.toString()) as Provenance;
  if (data.preview) throw new Error("Provenance records a preview build");
  if (data.commit !== expected.commit || data.version !== expected.version)
    throw new Error("Provenance does not name the exact candidate");
  const tree = execFileSync("git", ["rev-parse", "--verify", `${expected.commit}^{tree}`], {
    encoding: "utf8",
  }).trim();
  if (data.tree !== tree) throw new Error("Provenance tree mismatch");
  const names = data.assets.map((asset) => asset.name);
  if (!matchesAssets(data, expected) || !validAssets(data))
    throw new Error("Unexpected release assets or digest");
  const expectedSha256: Record<string, string> = Object.fromEntries(
    data.assets.map((asset) => [asset.name, asset.sha256]),
  );
  expectedSha256[PROVENANCE_ASSET] = createHash("sha256").update(bytes).digest("hex");
  const expectedSizes: Record<string, number> = Object.fromEntries(
    data.assets.map((asset) => [asset.name, asset.size]),
  );
  expectedSizes[PROVENANCE_ASSET] = bytes.length;
  const sums = names
    .filter((name) => name !== "SHA256SUMS")
    .sort()
    .map((name) => `${expectedSha256[name]}  ${name}\n`)
    .join("");
  if (createHash("sha256").update(sums).digest("hex") !== expectedSha256.SHA256SUMS)
    throw new Error("Checksum digest mismatch");
  return { assetNames: [...names, PROVENANCE_ASSET], expectedSha256, expectedSizes };
}

export function verifyLocal(
  directory: string,
  expected: Pick<Candidate, "commit" | "version">,
): Expectations {
  if (!COMMIT.test(expected.commit) || !VERSION.test(expected.version))
    throw new Error("Invalid release identity");
  const manifest = expectationsFromManifest(
    readFileSync(join(directory, PROVENANCE_ASSET)),
    expected,
  );
  for (const name of manifest.assetNames) {
    const bytes = readFileSync(join(directory, name));
    if (
      !bytes.length ||
      createHash("sha256").update(bytes).digest("hex") !== manifest.expectedSha256[name]
    )
      throw new Error(`Staged asset does not match its digest: ${name}`);
    if (bytes.length !== manifest.expectedSizes[name]) throw new Error("Staged size mismatch");
  }
  return manifest;
}

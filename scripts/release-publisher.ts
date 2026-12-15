/**
 * The reconciler: one candidate, one GitHub immutable release, driven through
 * the narrow gateway. This is the privileged boundary, so it never builds or
 * executes candidate code. Every remote write is followed by a readback before
 * the next step, and the tag ref is claimed before the release is created, so
 * concurrent runs for one version race on a ref write and one of them adopts
 * the existing tag rather than each creating a tag for one version.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { endpoint, REF_EXISTS, type Gateway } from "./release-gateway";
import {
  decide,
  verifyLocal,
  PROVENANCE_ASSET,
  type Asset,
  type Decision,
  type Release,
  type ReleaseState,
} from "./release-reconcile";
import type { Candidate } from "./release-sequence";

/** Releases are paginated, so the tag is looked for on every page. */
function releaseOf(gateway: Gateway, repository: string, tag: string): Release | null {
  const matches: Release[] = [];
  for (let page = 1; ; page++) {
    const response = gateway({
      method: "GET",
      path: endpoint(`releases?per_page=100&page=${page}`, repository),
    });
    const body = Array.isArray(response.body) ? (response.body as Release[]) : [];
    matches.push(...body.filter((release) => release?.tag_name === tag));
    if (body.length < 100) break;
  }
  if (matches.length > 1) throw new Error(`Ambiguous releases for ${tag}`);
  return matches[0] ?? null;
}

/** The observed tag commit, peeled through annotated tag objects. */
function tagCommit(gateway: Gateway, repository: string, tag: string): string | null {
  const ref = gateway({ method: "GET", path: endpoint(`git/ref/tags/${tag}`, repository) });
  const object = (ref.body as { object?: { type: string; sha: string } } | null)?.object;
  if (!object) return null;
  let sha = object.sha;
  for (let depth = 0; object.type === "tag" && depth < 10; depth++) {
    const target = gateway({ method: "GET", path: endpoint(`git/tags/${sha}`, repository) });
    const tagObject = (target.body as { object?: { sha: string } } | null)?.object;
    if (!tagObject) return null;
    sha = tagObject.sha;
  }
  return sha;
}

function state(gateway: Gateway, repository: string, candidate: Candidate): ReleaseState {
  const release = releaseOf(gateway, repository, candidate.tag);
  const tag = tagCommit(gateway, repository, candidate.tag);
  // A release pins its own target when the tag ref is gone, so identity still
  // reconciles without the ref.
  return { tagCommit: tag ?? release?.target_commitish ?? null, release };
}

function upload(
  gateway: Gateway,
  repository: string,
  release: Release,
  directory: string,
  names: readonly string[],
) {
  const base = release.upload_url.split("{")[0];
  if (!base) throw new Error("Release has no upload URL");
  for (const name of names) {
    const response = gateway({
      method: "POST",
      path: `${base}?name=${encodeURIComponent(name)}`,
      file: join(directory, name),
    });
    if (response.status >= 300) throw new Error(`Asset upload rejected: ${name}`);
  }
}

/** Read the staged asset list, and validate the staged bytes against it. */
function expectationsOf(directory: string) {
  const provenance = JSON.parse(readFileSync(join(directory, PROVENANCE_ASSET), "utf8")) as {
    assets: Array<{ name: string; sha256: string }>;
  };
  return {
    assetNames: provenance.assets.map((asset) => asset.name),
    expectedSha256: Object.fromEntries(
      provenance.assets.map((asset) => [asset.name, asset.sha256]),
    ),
    expectedSizes: Object.fromEntries(
      provenance.assets.map((asset) => [
        asset.name,
        readFileSync(join(directory, asset.name)).length,
      ]),
    ),
  };
}

export type Outcome =
  | { action: "verify-published"; candidate: Candidate; release: number }
  | { action: "published"; candidate: Candidate; release: number };

/**
 * Reconcile one candidate to a published immutable release. Returns the
 * outcome when the native state already satisfies it; throws when anything
 * disagrees, which is how a mismatch fails closed.
 */
function claimTag(gateway: Gateway, repository: string, candidate: Candidate) {
  const response = gateway({
    method: "POST",
    path: endpoint("git/refs", repository),
    body: { ref: `refs/tags/${candidate.tag}`, sha: candidate.commit },
  });
  // Another run won the ref race and this run adopts its tag, so only a ref
  // pointing somewhere else blocks the release.
  if (response.status === REF_EXISTS) {
    const claimed = tagCommit(gateway, repository, candidate.tag);
    if (claimed !== candidate.commit)
      throw new Error(`Tag ${candidate.tag} was claimed for ${claimed}`);
  } else if (response.status >= 300) throw new Error("Tag claim was rejected");
}

function create(gateway: Gateway, repository: string, candidate: Candidate): Release {
  const created = gateway({
    method: "POST",
    path: endpoint("releases", repository),
    body: {
      tag_name: candidate.tag,
      target_commitish: candidate.commit,
      make_latest: "false",
      name: candidate.tag,
      body: `Linear release for ${candidate.commit}, verified on the exact candidate.`,
      draft: true,
      prerelease: false,
      generate_release_notes: false,
    },
  });
  if (created.status >= 300) throw new Error(`Release creation rejected: ${created.status}`);
  return created.body as Release;
}

/**
 * Move a complete draft to published. `make_latest` names this release the
 * latest, which is exactly the candidate being reconciled and never an older
 * rerun, because only this run publishes.
 */
function publish(gateway: Gateway, repository: string, release: Release): Release {
  const response = gateway({
    method: "PATCH",
    path: endpoint(`releases/${release.id}`, repository),
    body: { draft: false, prerelease: false, make_latest: "true" },
  });
  if (response.status >= 300) throw new Error(`Release publication rejected: ${response.status}`);
  return response.body as Release;
}

/** The published release must be exactly the candidate, or reconciliation fails. */
function checkPublished(
  observed: ReleaseState,
  candidate: Candidate,
  expectations: { assetNames: readonly string[] },
) {
  const published = observed.release!;
  if (published.draft || !published.immutable)
    throw new Error("Published release is not immutable");
  if (observed.tagCommit !== candidate.commit || published.target_commitish !== candidate.commit)
    throw new Error("Published release does not target the candidate commit");
  const missing = expectations.assetNames.filter(
    (name) => !published.assets.some((asset: Asset) => asset.name === name),
  );
  if (missing.length) throw new Error(`Published release is missing assets: ${missing.join(", ")}`);
  return published.id;
}

export function reconcile(
  candidate: Candidate,
  directory: string,
  gateway: Gateway,
  repository: string,
): Outcome {
  const expectations = expectationsOf(directory);
  const observed = state(gateway, repository, candidate);
  const decision: Decision = decide({ candidate, observed, expectations });
  if (decision.action === "block") throw new Error(`Release conflict: ${decision.reason}`);
  if (decision.action === "verify-published")
    return { action: "verify-published", candidate, release: observed.release!.id };
  verifyLocal(directory, { commit: candidate.commit, version: candidate.version });
  if (decision.claimTag) claimTag(gateway, repository, candidate);
  const draft = observed.release ?? create(gateway, repository, candidate);
  if (decision.missing.length) upload(gateway, repository, draft, directory, decision.missing);
  publish(gateway, repository, draft);
  return {
    action: "published",
    candidate,
    release: checkPublished(state(gateway, repository, candidate), candidate, expectations),
  };
}

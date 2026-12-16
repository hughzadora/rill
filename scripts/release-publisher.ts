import { join } from "node:path";
import { endpoint, REF_EXISTS, TAG_NOT_FOUND, type Gateway } from "./release-gateway";
import {
  decide,
  verifyLocal,
  type Expectations,
  type Release,
  type ReleaseState,
} from "./release-reconcile";
import { type Candidate } from "../src/release-sequence";

function releaseOf(gateway: Gateway, repository: string, tag: string): Release | null {
  const matches: Release[] = [];
  for (let page = 1; ; page++) {
    const response = gateway({
      method: "GET",
      path: endpoint(`releases?per_page=100&page=${page}`, repository),
    });
    if (response.status !== 200) throw new Error(`Releases list failed: ${response.status}`);
    if (!Array.isArray(response.body)) throw new Error("Invalid releases response");
    const body = response.body as Release[];
    const filtered = body.filter((release) => release?.tag_name === tag);
    matches.push(...filtered);
    if (body.length < 100) break;
  }
  if (matches.length > 1) throw new Error(`Ambiguous releases for ${tag}`);
  return matches[0] ?? null;
}

function tagCommit(gateway: Gateway, repository: string, tag: string): string | null {
  const ref = gateway({ method: "GET", path: endpoint(`git/ref/tags/${tag}`, repository) });
  if (ref.status === TAG_NOT_FOUND) return null;
  if (ref.status !== 200) throw new Error(`Tag ref failed: ${ref.status}`);
  let object = (ref.body as { object: { type: string; sha: string } }).object;
  for (let depth = 0; object.type === "tag" && depth < 10; depth++) {
    const target = gateway({ method: "GET", path: endpoint(`git/tags/${object.sha}`, repository) });
    if (target.status !== 200) throw new Error("Cannot resolve tag");
    object = (target.body as { object: typeof object }).object;
  }
  if (object.type !== "commit" || !object.sha) throw new Error("Invalid tag target");
  return object.sha;
}

function state(gateway: Gateway, repository: string, candidate: Candidate): ReleaseState {
  const release = releaseOf(gateway, repository, candidate.tag);
  const tag = tagCommit(gateway, repository, candidate.tag);
  return { tagCommit: tag, release };
}

function upload(
  gateway: Gateway,
  repository: string,
  release: Release,
  directory: string,
  name: string,
) {
  const base = `https://uploads.github.com/repos/${repository}/releases/${release.id}/assets`;
  const response = gateway({
    method: "POST",
    path: `${base}?name=${encodeURIComponent(name)}`,
    file: join(directory, name),
  });
  if (response.status !== 201)
    throw new Error(`Asset upload rejected: ${name} (${response.status})`);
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
  if (created.status !== 201) throw new Error(`Release creation rejected`);
  return created.body as Release;
}

function claimTag(gateway: Gateway, repository: string, candidate: Candidate) {
  const response = gateway({
    method: "POST",
    path: endpoint("git/refs", repository),
    body: { ref: `refs/tags/${candidate.tag}`, sha: candidate.commit },
  });
  if (response.status === REF_EXISTS) {
    const claimed = tagCommit(gateway, repository, candidate.tag);
    if (claimed !== candidate.commit)
      throw new Error(`Tag ${candidate.tag} was claimed for ${claimed}`);
  } else if (response.status !== 201) throw new Error("Tag claim was rejected");
}

function publishRelease(
  gateway: Gateway,
  repository: string,
  candidate: Candidate,
  release: Release,
): Release {
  const response = gateway({
    method: "PATCH",
    path: endpoint(`releases/${release.id}`, repository),
    body: {
      tag_name: candidate.tag,
      draft: false,
      prerelease: false,
      make_latest: "true",
    },
  });
  if (response.status !== 200) throw new Error(`Release publication rejected: ${response.status}`);
  const published = response.body as Release;
  if (published.tag_name !== candidate.tag)
    throw new Error(`Release published without tag ${candidate.tag}`);
  return published;
}

function readDecision(
  gateway: Gateway,
  repository: string,
  candidate: Candidate,
  expectations: Expectations,
) {
  const observed = state(gateway, repository, candidate);
  const decision = decide({ candidate, observed, expectations });
  if (decision.action === "block") throw new Error(`Release conflict: ${decision.reason}`);
  return { decision, release: observed.release };
}

export function reconcile(
  candidate: Candidate,
  directory: string,
  gateway: Gateway,
  repository: string,
) {
  const expectations = verifyLocal(directory, candidate);
  const read = () => readDecision(gateway, repository, candidate, expectations);
  const { decision, release } = read();
  if (decision.action === "verify-published") return decision;
  if (decision.claimTag) claimTag(gateway, repository, candidate);
  const draft = release ?? create(gateway, repository, candidate);
  for (const name of decision.missing) upload(gateway, repository, draft, directory, name);
  const ready = read();
  if (
    ready.release?.id !== draft.id ||
    ready.decision.action !== "publish" ||
    ready.decision.missing.length
  )
    throw new Error("Incomplete release draft");
  publishRelease(gateway, repository, candidate, draft);
  if (read().decision.action !== "verify-published") throw new Error("Publication not confirmed");
  return { action: "published", candidate };
}

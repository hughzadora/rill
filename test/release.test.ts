import { afterEach, expect, test } from "bun:test";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  decide,
  planPublish,
  verifyLocal,
  PROVENANCE_ASSET,
  type Release,
  type ReleaseState,
} from "../scripts/release-reconcile";
import {
  BASELINE_TAG,
  VERSION,
  pendingCommits,
  sequence,
  sourceVersion,
  versionOf,
  type Candidate,
} from "../src/release-sequence";

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

const sha = (fill: string) => fill.padEnd(40, "0");

const candidate: Candidate = {
  version: "0.1.1",
  commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  tag: "v0.1.1",
};
const newer: Candidate = { version: "0.1.2", commit: sha("b"), tag: "v0.1.2" };
const assets = ["rill-0.1.1.tgz", "rill-standard-0.1.1.tgz"];
const digests = Object.fromEntries(assets.map((name) => [name, "b".repeat(64)]));
const sizes = Object.fromEntries(assets.map((name) => [name, 42]));
const expectations = { assetNames: assets, expectedSha256: digests, expectedSizes: sizes };

function release(overrides: Partial<Release> = {}): ReleaseState {
  return {
    tagCommit: candidate.commit,
    release: {
      id: 1,
      upload_url: "https://uploads.example.invalid/releases/1/assets{?name,label}",
      tag_name: candidate.tag,
      target_commitish: candidate.commit,
      draft: true,
      prerelease: false,
      immutable: false,
      assets: assets.map((name, index) => ({
        id: index + 1,
        name,
        state: "uploaded",
        size: sizes[name]!,
        digest: `sha256:${digests[name]}`,
      })),
      ...overrides,
    },
  };
}
function input(
  observed: ReleaseState,
  over: { candidate?: Candidate; expectations?: Partial<typeof expectations> } = {},
) {
  return {
    candidate: over.candidate ?? candidate,
    observed,
    expectations: { ...expectations, ...over.expectations },
  };
}

test("the baseline first-parent chain numbers squash merges once each", () => {
  const root = mkdtempSync(join(tmpdir(), "rill-release-sequence-"));
  dirs.push(root);
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Release test");
  git("config", "user.email", "release@example.invalid");
  writeFileSync(join(root, "base"), "base\n");
  git("add", ".");
  git("commit", "-qm", "baseline");
  git("tag", BASELINE_TAG);
  const write = (name: string) => {
    writeFileSync(join(root, name), `${name}\n`);
    git("add", ".");
    git("commit", "-qm", `add ${name}`);
    return git("rev-parse", "HEAD");
  };
  const first = write("one");
  git("checkout", "-qb", "topic");
  for (const name of ["two", "three", "four"]) write(name);
  git("checkout", "-q", "main");
  git("merge", "-q", "--squash", "topic");
  git("commit", "-qm", "squash topic");
  const second = git("rev-parse", "HEAD");
  expect(pendingCommits(root, first)).toEqual([first]);
  expect(sequence(root, second)).toEqual([
    { version: "0.1.1", commit: first, tag: "v0.1.1" },
    { version: "0.1.2", commit: second, tag: "v0.1.2" },
  ]);
  // Two closely spaced accepted merges produce two candidates, not one.
  expect(sequence(root, second).map((entry) => entry.version)).toEqual(["0.1.1", "0.1.2"]);
});

test("source metadata derives current, next and stale-branch versions from main history", () => {
  const root = mkdtempSync(join(tmpdir(), "rill-source-version-"));
  dirs.push(root);
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
  const commitFile = (name: string) => {
    writeFileSync(join(root, name), `${name}\n`);
    git("add", ".");
    git("commit", "-qm", `add ${name}`);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Source version test");
  git("config", "user.email", "source-version@example.invalid");
  writeFileSync(join(root, "base"), "base\n");
  git("add", ".");
  git("commit", "-qm", "baseline");
  git("tag", BASELINE_TAG);
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  expect(sourceVersion(root)).toBe("0.1.0");

  const first = commitFile("first");
  git("update-ref", "refs/remotes/origin/main", first);
  expect(sourceVersion(root)).toBe("0.1.1");
  git("checkout", "-qb", "topic");
  commitFile("topic-one");
  commitFile("topic-two");
  expect(sourceVersion(root)).toBe("0.1.2");

  git("checkout", "-q", "main");
  const second = commitFile("second-main");
  git("update-ref", "refs/remotes/origin/main", second);
  git("checkout", "-q", "topic");
  expect(() => sourceVersion(root)).toThrow("Task branch is stale");
  git("rebase", "main");
  expect(sourceVersion(root)).toBe("0.1.3");

  git("checkout", "--detach", second);
  expect(sourceVersion(root)).toBe("0.1.2");
});

test("only the linear v0.1.N line converts, and the baseline itself is never a candidate", () => {
  expect(versionOf(1)).toBe("0.1.1");
  expect(VERSION.test("0.1.19")).toBe(true);
  expect(() => versionOf(0)).toThrow();
  for (const bad of ["0.2.1", "0.1.0", "v0.1.1", "0.1.01", "1.0.0"])
    expect(VERSION.test(bad)).toBe(false);
});

test("a matching published release is a no-op and a missing tag publishes", () => {
  expect(decide(input({ tagCommit: null, release: null }))).toEqual({
    action: "publish",
    candidate,
    missing: assets,
    claimTag: true,
  });
  expect(decide(input(release())).action).toBe("publish");
  const published = release({ draft: false, immutable: true });
  expect(decide(input(published))).toEqual({ action: "verify-published", candidate });
});

test("an interrupted publication resumes only the missing assets", () => {
  const partial = release({ assets: [release().release!.assets[0]!] });
  expect(decide(input(partial))).toEqual({
    action: "publish",
    candidate,
    missing: [assets[1]!],
    claimTag: false,
  });
  expect(decide(input(release({ assets: [] })))).toEqual({
    action: "publish",
    candidate,
    missing: assets,
    claimTag: false,
  });
});

test("a rerun of a published release changes nothing", () => {
  expect(decide(input(release({ draft: false, immutable: true })))).toEqual({
    action: "verify-published",
    candidate,
  });
  // A release recorded for another candidate is never adopted.
  expect(decide(input(release({ tag_name: newer.tag }), { candidate: newer })).action).toBe(
    "block",
  );
});

test("wrong tags, targets, digests and sequence entries all fail closed", () => {
  const observed = [
    { tagCommit: null, release: release().release },
    { ...release(), tagCommit: sha("c") },
    release({ tag_name: "v0.1.2" }),
    release({ target_commitish: sha("c") }),
    release({ prerelease: true }),
    release({ draft: false }),
    release({
      assets: [
        ...release().release!.assets,
        { id: 3, name: "extra", state: "uploaded", size: 1, digest: null },
      ],
    }),
    release({
      assets: [
        {
          id: 1,
          name: assets[0]!,
          state: "starter",
          size: sizes[assets[0]!]!,
          digest: null,
        },
      ],
    }),
    release({
      assets: [{ id: 1, name: assets[0]!, state: "uploaded", size: 1, digest: null }],
    }),
    release({
      assets: [
        {
          id: 1,
          name: assets[0]!,
          state: "uploaded",
          size: sizes[assets[0]!]!,
          digest: "sha256:bad",
        },
      ],
    }),
    release({ draft: false, immutable: true, assets: [] }), // published with no assets
  ];
  for (const state of observed) expect(decide(input(state)).action).toBe("block");
  for (const bad of [{ ...candidate, version: "0.2.1", tag: "v0.2.1" }, newer])
    expect(decide(input(release(), { candidate: bad })).action).toBe("block");
  // A release recorded for a different candidate is never adopted by it.
  const published = {
    ...release({
      tag_name: newer.tag,
      target_commitish: newer.commit,
      draft: false,
      immutable: true,
    }),
    tagCommit: newer.commit,
  };
  expect(decide(input(published, { candidate: newer })).action).toBe("verify-published");
});

test("the staged side skips published work and fails on a conflict", () => {
  // An observed size that disagrees with the staged bytes blocks publication.
  expect(
    decide(
      input(release({ draft: false, immutable: true }), {
        expectations: { expectedSizes: { ...sizes, [assets[0]!]: 7 } },
      }),
    ).action,
  ).toBe("block");
  expect(planPublish(candidate, null)).toEqual({ action: "publish" });
  expect(planPublish(candidate, release({ draft: false, immutable: true }).release)).toEqual({
    action: "skip",
  });
  expect(planPublish(candidate, release().release)).toEqual({ action: "publish" });
  for (const bad of [
    release({ tag_name: "v0.1.9" }).release,
    release({ target_commitish: sha("d") }).release,
    release({ prerelease: true }).release,
    release({ draft: false, immutable: false }).release,
  ])
    expect(planPublish(candidate, bad).action).toBe("fail");
});

function stagedDirectory() {
  const root = mkdtempSync(join(tmpdir(), "rill-release-local-"));
  dirs.push(root);
  const assets = ["rill-0.1.1.tgz", "rill-standard-0.1.1.tgz", "rill-plugin.zip", "SHA256SUMS"];
  const bytes: Record<string, string> = {};
  const payloads = assets.filter((name) => name !== "SHA256SUMS");
  for (const name of payloads) {
    writeFileSync(join(root, name), `payload ${name}`);
    bytes[name] = createHash("sha256")
      .update(readFileSync(join(root, name)))
      .digest("hex");
  }
  writeFileSync(
    join(root, "SHA256SUMS"),
    payloads
      .sort()
      .map((name) => `${bytes[name]}  ${name}\n`)
      .join(""),
  );
  bytes["SHA256SUMS"] = createHash("sha256")
    .update(readFileSync(join(root, "SHA256SUMS")))
    .digest("hex");
  writeFileSync(
    join(root, PROVENANCE_ASSET),
    JSON.stringify({
      commit: candidate.commit,
      tree: execFileSync("git", ["rev-parse", `${candidate.commit}^{tree}`], {
        encoding: "utf8",
      }).trim(),
      version: candidate.version,
      preview: false,
      assets: assets.map((name) => ({
        name,
        sha256: bytes[name],
        size: readFileSync(join(root, name)).length,
      })),
    }),
  );
  bytes[PROVENANCE_ASSET] = createHash("sha256")
    .update(readFileSync(join(root, PROVENANCE_ASSET)))
    .digest("hex");
  return { root, bytes };
}

test("local verification binds provenance, bytes and the exact candidate", () => {
  const { root, bytes } = stagedDirectory();
  const local = verifyLocal(root, candidate);
  expect(local.expectedSha256).toEqual(bytes);
  expect(local.expectedSizes).toMatchObject({
    [assets[0]!]: readFileSync(join(root, assets[0]!)).length,
    [assets[1]!]: readFileSync(join(root, assets[1]!)).length,
  });
  expect(
    verifyLocal(root, { commit: candidate.commit, version: candidate.version }).expectedSha256,
  ).toEqual(bytes);
  expect(() => verifyLocal(root, { commit: sha("c"), version: candidate.version })).toThrow();
  expect(() => verifyLocal(root, { commit: candidate.commit, version: "0.2.1" })).toThrow();
  writeFileSync(join(root, assets[0]!), "changed");
  expect(() => verifyLocal(root, candidate)).toThrow(/digest/);
  expect(() =>
    verifyLocal(root, { commit: candidate.commit, version: candidate.version }),
  ).toThrow();
});

test("a preview build is refused as not the stable candidate", () => {
  const root = mkdtempSync(join(tmpdir(), "rill-release-preview-"));
  dirs.push(root);
  for (const name of assets) writeFileSync(join(root, name), `payload ${name}`);
  writeFileSync(
    join(root, PROVENANCE_ASSET),
    JSON.stringify({
      commit: candidate.commit,
      tree: execFileSync("git", ["rev-parse", `${candidate.commit}^{tree}`], {
        encoding: "utf8",
      }).trim(),
      version: candidate.version,
      preview: true,
      assets: assets.map((name) => ({
        name,
        sha256: createHash("sha256")
          .update(readFileSync(join(root, name)))
          .digest("hex"),
      })),
    }),
  );
  expect(() => verifyLocal(root, { commit: candidate.commit, version: candidate.version })).toThrow(
    /preview/,
  );
});

test("the packager derives the release version and refuses caller-supplied versions", () => {
  const script = resolve("scripts/package-release.ts");
  const destination = mkdtempSync(join(tmpdir(), "rill-pkg-"));
  dirs.push(destination);
  const cases = [
    [sha("a")],
    [
      execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
      destination,
      "0.1.29",
    ],
    [sha("a"), destination, "--preview"],
    [sha("zz"), destination],
  ];
  for (const args of cases) {
    const result = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    expect(result.status).not.toBe(0);
    expect(result.stderr + result.stdout).toContain("error: Usage: just release-package");
  }
});

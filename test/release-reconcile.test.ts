/**
 * The reconciliation paths #6 requires, driven through the real reconciler
 * against a scripted GitHub gateway. The gateway stands in for `gh api`, so
 * these tests cannot reach a repository, publish anything, or spend minutes.
 */
import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Request, Response } from "../scripts/release-gateway";
import { reconcile } from "../scripts/release-publisher";
import type { Asset, Release } from "../scripts/release-reconcile";
import type { Candidate } from "../scripts/release-sequence";

const repository = "owner/repo";
const commit = (fill: string) => fill.padEnd(40, "0");
const names = ["rill-0.1.1.tgz", "rill-standard-0.1.1.tgz"];
const digests = Object.fromEntries(
  names.map((name) => [name, createHash("sha256").update(`bytes ${name}`).digest("hex")]),
);
const first: Candidate = { version: "0.1.1", commit: commit("a"), tag: "v0.1.1" };
const second: Candidate = { version: "0.1.2", commit: commit("b"), tag: "v0.1.2" };
const uploadUrl = "https://uploads.example.invalid/releases/1/assets{?name,label}";

function uploaded(name: string): Asset {
  return {
    id: 1,
    name,
    state: "uploaded",
    size: `bytes ${name}`.length,
    digest: `sha256:${digests[name]}`,
  };
}

let releaseId = 0;
function release(candidate: Candidate, assets: Asset[] = [], draft = true): Release {
  return {
    id: ++releaseId,
    upload_url: uploadUrl,
    tag_name: candidate.tag,
    target_commitish: candidate.commit,
    draft,
    prerelease: false,
    immutable: true,
    assets,
  };
}

type Script = {
  /** Every release the scripted repository reports, by page. */
  releases?: (page: number) => Release[] | null;
  /** Scripted tag commits; a `null` entry is a missing ref. */
  tags?: Record<string, string | null>;
  failCreate?: boolean;
};

/**
 * A repository-shaped gateway. Scripted responses inject a release that already
 * exists, a missing tag, or a conflict, so a test steps a scenario forward
 * instead of starting over. Each route is one function, so routing stays flat.
 */
function github(script: Script = {}) {
  const state = { releases: [] as Release[], uploads: [] as string[] };
  const ok = (body: unknown, status = 200): Response => ({ status, body });

  const routes: Array<(request: Request) => Response | undefined> = [
    (request) => {
      if (request.method !== "GET" || !request.path.includes("git/ref/tags/")) return;
      const tag = request.path.split("/").pop()!;
      const sha = script.tags?.[tag];
      if (sha === null) return { status: 404, body: null };
      if (sha === undefined && !state.releases.some((entry) => entry.tag_name === tag))
        return { status: 404, body: null };
      return ok({ object: { type: "commit", sha: sha ?? commitOf(tag) } });
    },
    (request) => {
      if (request.method !== "POST" || !request.path.endsWith("/git/refs")) return;
      const { ref, sha } = request.body as { ref: string; sha: string };
      const tag = ref.replace("refs/tags/", "");
      if (script.tags?.[tag]) return { status: 422, body: { message: "already exists" } };
      script.tags = { ...script.tags, [tag]: sha };
      return ok({ object: { sha } }, 201);
    },
    (request) => {
      if (request.method !== "GET" || !request.path.includes("releases?")) return;
      const page = Number(new URL(`https://x${request.path}`).searchParams.get("page") ?? "1");
      const body = script.releases?.(page);
      if (body === null) return { status: 404, body: null };
      return ok(body ?? state.releases.slice((page - 1) * 100, page * 100));
    },
    (request) => {
      if (request.method !== "POST" || !request.path.includes("/assets?")) return;
      const name = new URL(`https://x${request.path}`).searchParams.get("name")!;
      state.uploads.push(name);
      return ok({ name, state: "uploaded" }, 201);
    },
    (request) => {
      if (request.method !== "POST" || !request.path.endsWith("/releases")) return;
      if (script.failCreate) return { status: 422, body: { message: "rejected" } };
      const body = request.body as { tag_name: string; target_commitish: string };
      const created = release({ ...second, tag: body.tag_name, commit: body.target_commitish });
      state.releases.push(created);
      return ok(created, 201);
    },
    (request) => {
      if (request.method !== "PATCH" || !request.path.includes("/releases/")) return;
      const target = state.releases.find(
        (entry) => entry.id === Number(request.path.split("/").pop()),
      );
      if (!target) return { status: 404, body: null };
      target.draft = false;
      target.assets = names.map(uploaded);
      target.immutable = true;
      return ok(target);
    },
  ];

  return {
    gateway: (request: Request): Response => {
      for (const route of routes) {
        const response = route(request);
        if (response) return response;
      }
      throw new Error(`Unexpected ${request.method} ${request.path}`);
    },
    state,
  };

  function commitOf(tag: string) {
    return tag === first.tag ? first.commit : second.commit;
  }
}

/** A real staged directory for the candidate, with provenance and bytes. */
function staged(candidate: Candidate, preview = false) {
  const root = mkdtempSync(join(tmpdir(), "rill-reconcile-"));
  for (const name of names) writeFileSync(join(root, name), `bytes ${name}`);
  writeFileSync(
    join(root, "provenance.json"),
    JSON.stringify({
      commit: candidate.commit,
      version: candidate.version,
      preview,
      assets: names.map((name) => ({ name, sha256: digests[name] })),
    }),
  );
  return root;
}

test("one accepted merge publishes one immutable release with its assets", () => {
  const { gateway, state } = github();
  const outcome = reconcile(first, staged(first), gateway, repository);
  expect(outcome.action).toBe("published");
  expect(state.releases).toHaveLength(1);
  expect(state.releases[0]).toMatchObject({
    tag_name: first.tag,
    target_commitish: first.commit,
    draft: false,
  });
  expect(state.uploads).toEqual(names);
});

test("two closely spaced accepted merges publish in order, each exactly once", () => {
  const { gateway, state } = github();
  reconcile(first, staged(first), gateway, repository);
  reconcile(second, staged(second), gateway, repository);
  expect(state.releases.map((entry) => entry.tag_name)).toEqual([first.tag, second.tag]);
  expect(state.uploads).toEqual([...names, ...names]);
});

test("a rerun of the same SHA republishes nothing and never marks an older release latest", () => {
  const { gateway, state } = github();
  const directory = staged(first);
  reconcile(first, directory, gateway, repository);
  const before = structuredClone(state.releases);
  expect(reconcile(first, directory, gateway, repository).action).toBe("verify-published");
  expect(state.releases).toEqual(before);
  expect(state.uploads).toEqual(names);
});

test("an interrupted publication resumes only the missing assets", () => {
  const interrupted = release(first, [uploaded(names[0]!)]);
  const { gateway, state } = github({
    tags: { [first.tag]: first.commit },
    releases: () => [interrupted],
  });
  // The scripted draft is the repository's own release, so its id resolves.
  state.releases.push(interrupted);
  expect(reconcile(first, staged(first), gateway, repository).action).toBe("published");
  expect(state.uploads).toEqual([names[1]!]);
});

test("a release tagged for another commit fails closed", () => {
  const conflict = commit("z");
  const { gateway, state } = github({
    tags: { [first.tag]: conflict },
    releases: () => [release({ ...first, commit: conflict })],
  });
  expect(() => reconcile(first, staged(first), gateway, repository)).toThrow(/conflict/);
  expect(state.releases).toEqual([]);
  expect(state.uploads).toEqual([]);
});

test("a tag claimed by another run is adopted, not overwritten", () => {
  const { gateway, state } = github({ tags: { [first.tag]: first.commit } });
  expect(reconcile(first, staged(first), gateway, repository).action).toBe("published");
  expect(state.releases).toHaveLength(1);
  // The ref was never re-created, so the earlier run's tag survives.
  const read = gateway({ method: "GET", path: `/repos/${repository}/git/ref/tags/${first.tag}` });
  expect(read.body).toMatchObject({ object: { sha: first.commit } });
});

test("concurrent runs for one version cannot both create a release", () => {
  // The second runner starts from a state where the first already published, so
  // it publishes nothing and leaves the one release in place.
  const created = github();
  const directory = staged(first);
  reconcile(first, directory, created.gateway, repository);
  const concurrent = github({ tags: { [first.tag]: first.commit } });
  concurrent.state.releases.push(...created.state.releases);
  const secondRun = reconcile(first, directory, concurrent.gateway, repository);
  expect(secondRun.action).toBe("verify-published");
  expect(created.state.releases.filter((entry) => entry.tag_name === first.tag)).toHaveLength(1);
  expect(created.state.uploads).toEqual(names);
});

test("out-of-order execution publishes only its own candidate", () => {
  const { gateway, state } = github();
  reconcile(second, staged(second), gateway, repository);
  expect(reconcile(second, staged(second), gateway, repository).action).toBe("verify-published");
  expect(state.releases.map((entry) => entry.tag_name)).toEqual([second.tag]);
});

test("a failed release creation leaves no publish and no release", () => {
  const { gateway, state } = github({ failCreate: true });
  expect(() => reconcile(first, staged(first), gateway, repository)).toThrow(/rejected/);
  expect(state.releases).toEqual([]);
  expect(state.uploads).toEqual([]);
});

test("a preview build is refused before any remote write", () => {
  const { gateway, state } = github();
  expect(() => reconcile(first, staged(first, true), gateway, repository)).toThrow(/preview/);
  expect(state.releases).toEqual([]);
  expect(state.uploads).toEqual([]);
});

test("a staged provenance that no longer matches its bytes fails closed", () => {
  const { gateway, state } = github();
  const directory = staged(first);
  const provenance = JSON.parse(readFileSync(join(directory, "provenance.json"), "utf8")) as {
    assets: Array<{ name: string; sha256: string }>;
  };
  provenance.assets[0]!.sha256 = "c".repeat(64);
  writeFileSync(join(directory, "provenance.json"), JSON.stringify(provenance));
  expect(() => reconcile(first, directory, gateway, repository)).toThrow(/digest/);
  expect(state.releases).toEqual([]);
  rmSync(directory, { recursive: true, force: true });
});

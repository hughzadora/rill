import { execFileSync } from "node:child_process";
/**
 * The reconciliation paths #6 requires, driven through the real reconciler
 * against a scripted GitHub gateway. The gateway stands in for `gh api`, so
 * these tests cannot reach a repository, publish anything, or spend minutes.
 */
import { pending } from "../scripts/release-stage";
import { afterEach, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Request, Response } from "../scripts/release-gateway";
import { reconcile } from "../scripts/release-publisher";
import { expectsPluginArchive, type Asset, type Release } from "../scripts/release-reconcile";
import type { Candidate } from "../src/release-sequence";

const repository = "owner/repo";
const commit = (fill: string) => fill.padEnd(40, "0");
const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});
const files = (candidate: Candidate) => [
  `rill-${candidate.version}.tgz`,
  `rill-standard-${candidate.version}.tgz`,
  ...(expectsPluginArchive(candidate.commit) ? ["rill-plugin.zip"] : []),
  "SHA256SUMS",
];

const first: Candidate = {
  version: "0.1.1",
  commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  tag: "v0.1.1",
};
const second: Candidate = {
  version: "0.1.2",
  commit: execFileSync("git", ["rev-parse", "v0.1.0"], { encoding: "utf8" }).trim(),
  tag: "v0.1.2",
};
const names = [...files(first), "provenance.json"];
const uploadUrl = "https://uploads.example.invalid/releases/1/assets{?name,label}";

function uploaded(name: string, bytes = Buffer.from(`bytes ${name}`)): Asset {
  return {
    id: 1,
    name,
    state: "uploaded",
    size: bytes.length,
    digest: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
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
  releases?: Release[];
  tags?: Record<string, string | null>;
  failCreate?: boolean;
};

function github(script: Script = {}) {
  const state = { latest: "", releases: script.releases ?? [], uploads: [] as string[] };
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
      const page = Number(new URL(request.path, "https://api.github.com").searchParams.get("page"));
      return ok(structuredClone(state.releases.slice((page - 1) * 100, page * 100)));
    },
    (request) => {
      if (request.method !== "POST" || !request.path.includes("/assets?")) return;
      const url = new URL(request.path);
      const name = url.searchParams.get("name")!;
      const target = state.releases.find(
        (item) => item.id === Number(url.pathname.split("/").at(-2)),
      )!;
      if (!target.draft || target.assets.some((item) => item.name === name))
        throw new Error("Duplicate upload");
      target.assets.push(uploaded(name, readFileSync(request.file!)));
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
      const body = request.body as { tag_name?: string; make_latest?: string };
      if (!body.tag_name) target.tag_name = `untagged-${target.id}`;
      target.draft = false;
      if (body.make_latest === "true") state.latest = target.tag_name;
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

function staged(candidate: Candidate, preview = false) {
  const root = mkdtempSync(join(tmpdir(), "rill-reconcile-"));
  dirs.push(root);
  const names = files(candidate);
  for (const name of names) writeFileSync(join(root, name), `bytes ${name}`);
  const actualDigests: Record<string, string> = {};
  for (const name of names) {
    if (name === "SHA256SUMS")
      writeFileSync(
        join(root, name),
        names
          .filter((file) => file !== "SHA256SUMS")
          .sort()
          .map((file) => `${actualDigests[file]}  ${file}\n`)
          .join(""),
      );
    const content = readFileSync(join(root, name));
    actualDigests[name] = createHash("sha256").update(content).digest("hex");
  }
  writeFileSync(
    join(root, "provenance.json"),
    JSON.stringify(
      {
        commit: candidate.commit,
        tree: execFileSync("git", ["rev-parse", `${candidate.commit}^{tree}`], {
          encoding: "utf8",
        }).trim(),
        version: candidate.version,
        preview,
        assets: names.map((name) => ({
          name,
          sha256: actualDigests[name],
          size: readFileSync(join(root, name)).length,
        })),
      },
      null,
      2,
    ) + "\n",
  );
  return root;
}

test("plugin ZIP expectations preserve archive-era releases and the repository-source snapshot", () => {
  const baseline = execFileSync("git", ["rev-parse", "v0.1.0"], { encoding: "utf8" }).trim();
  const archiveWithoutCodex = execFileSync("git", ["rev-parse", "v0.1.27"], {
    encoding: "utf8",
  }).trim();
  const archiveWithCodex = execFileSync("git", ["rev-parse", "v0.1.28"], {
    encoding: "utf8",
  }).trim();

  expect(expectsPluginArchive(baseline)).toBe(false);
  expect(expectsPluginArchive(archiveWithoutCodex)).toBe(true);
  expect(expectsPluginArchive(archiveWithCodex)).toBe(true);
  expect(expectsPluginArchive(first.commit)).toBe(true);
  expect(files(second)).toEqual(["rill-0.1.2.tgz", "rill-standard-0.1.2.tgz", "SHA256SUMS"]);
  expect(files(first)).toEqual([
    "rill-0.1.1.tgz",
    "rill-standard-0.1.1.tgz",
    "rill-plugin.zip",
    "SHA256SUMS",
  ]);
});

test("one accepted merge publishes one immutable release with all candidate assets", () => {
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
  const secondNames = [...files(second), "provenance.json"];
  reconcile(first, staged(first), gateway, repository);
  reconcile(second, staged(second), gateway, repository);
  reconcile(first, staged(first), gateway, repository);
  expect(state.latest).toBe(second.tag);
  expect(state.releases.map((entry) => entry.tag_name)).toEqual([first.tag, second.tag]);
  expect(state.uploads.length).toBe(names.length + secondNames.length);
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
    releases: [interrupted],
  });

  const result = reconcile(first, staged(first), gateway, repository);
  expect(result.action).toBe("published");
  expect(state.uploads).toEqual(names.slice(1));
});

test("a release tagged for another commit fails closed", () => {
  const conflict = commit("c");
  const other = release({ ...first, commit: conflict });
  const { gateway, state } = github({ tags: { [first.tag]: conflict }, releases: [other] });
  const before = structuredClone(state.releases);
  expect(() => reconcile(first, staged(first), gateway, repository)).toThrow(/conflict/);
  expect(state.releases).toEqual(before);
  expect(state.uploads).toEqual([]);
});

test("a tag claimed by another run is adopted, not overwritten", () => {
  const { gateway, state } = github({ tags: { [first.tag]: first.commit } });
  expect(reconcile(first, staged(first), gateway, repository).action).toBe("published");
  expect(state.releases).toHaveLength(1);
  const read = gateway({ method: "GET", path: `/repos/${repository}/git/ref/tags/${first.tag}` });
  expect(read.body).toMatchObject({ object: { sha: first.commit } });
});

test("a competing tag claim cannot redirect publication", () => {
  const { gateway, state } = github();
  const race = (request: Request) => {
    if (request.path.endsWith("/git/refs"))
      gateway({ ...request, body: { ref: `refs/tags/${first.tag}`, sha: second.commit } });
    return gateway(request);
  };
  expect(() => reconcile(first, staged(first), race, repository)).toThrow(/claimed/);
  expect(state.releases).toEqual([]);
});

test("out-of-order CI completions wait for a verified prefix and recover in order", () => {
  const history = [first, second];
  const check = () => {};
  expect(pending(history, [], check, (sha) => sha === second.commit)).toEqual([]);
  expect(pending(history, [], check, (sha) => sha === first.commit)).toEqual([first]);
  expect(pending(history, [], check, () => true)).toEqual(history);
  expect(() => pending(history, [release(second, [], false)], check, () => true)).toThrow(/Gap/);
});

test("a corrupted upload stops before the irreversible publish step", () => {
  const { gateway, state } = github();
  const corrupt = (request: Request) => {
    const response = gateway(request);
    if (request.file) state.releases[0]!.assets[0]!.digest = null;
    return response;
  };
  expect(() => reconcile(first, staged(first), corrupt, repository)).toThrow(/digest/);
  expect(state.releases[0]!.draft).toBe(true);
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

test("a new candidate without its plugin ZIP fails before remote writes", () => {
  const { gateway, state } = github();
  const directory = staged(first);
  rmSync(join(directory, "rill-plugin.zip"));
  expect(() => reconcile(first, directory, gateway, repository)).toThrow();
  expect(state.releases).toEqual([]);
  expect(state.uploads).toEqual([]);
});

test("a plugin ZIP with bytes that differ from provenance fails before remote writes", () => {
  const { gateway, state } = github();
  const directory = staged(first);
  writeFileSync(join(directory, "rill-plugin.zip"), "corrupted plugin archive");
  expect(() => reconcile(first, directory, gateway, repository)).toThrow(/digest/);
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

test("contradictory tree, size or per-asset version stops before writes", () => {
  const { gateway, state } = github();
  const directory = staged(first);
  const path = join(directory, "provenance.json");
  const original = readFileSync(path, "utf8");
  for (const change of [{ tree: "0".repeat(40) }, { version: "0.0.37" }, { size: 1 }]) {
    const data = JSON.parse(original);
    Object.assign("tree" in change ? data : data.assets[0], change);
    writeFileSync(path, JSON.stringify(data));
    expect(() => reconcile(first, directory, gateway, repository)).toThrow();
    expect(state.releases).toEqual([]);
  }
});

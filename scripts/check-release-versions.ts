import { JSON5 } from "bun";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { lockfile, manifests, workspaces } from "../src/layout";

const host = manifests.host;

function compareVersions(source: string, version: unknown, mirror: string, mirrored: unknown) {
  for (const [path, value] of [
    [source, version],
    [mirror, mirrored],
  ]) {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error(`Missing valid version in ${path}`);
    }
  }
  if (version !== mirrored) {
    throw new Error(`Version mismatch: ${source} (${version}) and ${mirror} (${mirrored})`);
  }
}

function checkReleaseVersions(root: string) {
  const read = (path: string) => readFileSync(resolve(root, path), "utf8");
  const sourceOnly = process.argv[2] === "--source";
  const plugin = JSON.parse(read(manifests.plugin)) as { version?: unknown };
  const hostManifest = JSON.parse(read(host)) as { version?: unknown };
  const codexManifest = JSON.parse(read(manifests.codexPlugin)) as { version?: unknown };
  const standardManifest = JSON.parse(read(manifests.standard)) as { version?: unknown };
  const lock = JSON5.parse(read(lockfile)) as {
    workspaces?: Record<string, { version?: unknown }>;
  };
  const lockVersion = lock.workspaces?.[workspaces.standard]?.version;
  if (sourceOnly) {
    if (
      [
        plugin.version,
        hostManifest.version,
        codexManifest.version,
        standardManifest.version,
        lockVersion,
      ].some((value) => value !== undefined)
    )
      throw new Error("Source manifests must not carry release versions");
    return;
  }
  for (const mirror of [host, manifests.codexPlugin]) {
    compareVersions(
      manifests.plugin,
      JSON.parse(read(manifests.plugin)).version,
      resolve(root, mirror),
      JSON.parse(read(mirror)).version,
    );
  }
  for (const unit of ["standard"] as const) {
    const manifest = manifests[unit];
    const workspace = workspaces[unit];
    compareVersions(
      manifest,
      JSON.parse(read(manifest)).version,
      lockfile,
      lock.workspaces?.[workspace]?.version,
    );
    compareVersions(
      manifests.plugin,
      JSON.parse(read(manifests.plugin)).version,
      manifest,
      JSON.parse(read(manifest)).version,
    );
  }
}

try {
  checkReleaseVersions(process.cwd());
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}

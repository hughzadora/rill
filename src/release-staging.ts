import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from "node:fs";
import { join } from "node:path";

const RELEASE_VERSION = /^0\.1\.[1-9]\d*$/;

/**
 * download-artifact v8 extracts a single matching artifact directly into the
 * requested path, but creates named subdirectories when multiple artifacts
 * match. Normalize the single-artifact case to the versioned directory layout
 * consumed by the release reconciler. The normal publisher still verifies the
 * complete provenance, asset list, checksums and trusted main history.
 */
export function normalizeSingleReleaseArtifact(root: string): boolean {
  const entries = readdirSync(root, { withFileTypes: true });
  if (!entries.some((entry) => entry.name === "provenance.json")) return false;
  if (!entries.some((entry) => entry.name === "SHA256SUMS")) return false;

  const provenance = JSON.parse(readFileSync(join(root, "provenance.json"), "utf8")) as {
    version?: unknown;
  };
  const version = provenance.version;
  if (typeof version !== "string" || !RELEASE_VERSION.test(version))
    throw new Error("Single staged artifact must identify one valid Rill release version");

  const destination = join(root, `release-${version}`);
  if (existsSync(destination))
    throw new Error(`Refusing to overwrite staged artifact directory ${destination}`);
  if (entries.some((entry) => !entry.isFile()))
    throw new Error("Flat single-artifact staging must contain files only");

  mkdirSync(destination);
  for (const entry of entries) renameSync(join(root, entry.name), join(destination, entry.name));
  return true;
}

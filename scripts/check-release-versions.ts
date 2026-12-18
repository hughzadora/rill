import { JSON5 } from "bun";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { lockfile, manifests, pluginRoot, workspaces } from "../src/layout";
import { readProject } from "../src/manifest";
import {
  claudePluginManifestSchema,
  codexPluginManifestSchema,
  marketplaceManifestSchema,
  releaseVersionSchema,
  sourcePluginManifestSchema,
  standardPackageManifestSchema,
} from "../src/project-schema";

function compareVersions(source: string, version: string, mirror: string, mirrored: string) {
  if (version !== mirrored)
    throw new Error(`Version mismatch: ${source} (${version}) and ${mirror} (${mirrored})`);
}

function checkReleaseVersions(root: string) {
  const read = (path: string) => readFileSync(resolve(root, path), "utf8");
  const sourceOnly = process.argv[2] === "--source";
  sourcePluginManifestSchema.parse(JSON.parse(read(manifests.plugin)));
  const claude = claudePluginManifestSchema.parse(JSON.parse(read(manifests.host)));
  const codex = codexPluginManifestSchema.parse(JSON.parse(read(manifests.codexPlugin)));
  const marketplace = marketplaceManifestSchema.parse(JSON.parse(read(manifests.marketplace)));
  const standard = standardPackageManifestSchema.parse(JSON.parse(read(manifests.standard)));
  const lock = JSON5.parse(read(lockfile)) as {
    workspaces?: Record<string, { version?: unknown }>;
  };
  const lockVersion = lock.workspaces?.[workspaces.standard]?.version;

  if (JSON.stringify(claude.skills) !== JSON.stringify(codex.skills))
    throw new Error("Claude and Codex manifests must expose identical Skill paths");
  if (marketplace.plugins[0].source !== `./${pluginRoot}`)
    throw new Error("Marketplace source must resolve to the canonical plugin directory");

  if (sourceOnly) {
    const expected = readProject(root).release("plugin").version;
    compareVersions("Git first-parent release sequence", expected, manifests.host, claude.version);
    compareVersions(
      "Git first-parent release sequence",
      expected,
      manifests.codexPlugin,
      codex.version,
    );
    if (standard.version !== undefined || lockVersion !== undefined)
      throw new Error("Standard source manifest and lockfile must not carry a release version");
    return;
  }

  compareVersions(manifests.host, claude.version, manifests.codexPlugin, codex.version);

  const standardVersion = releaseVersionSchema.parse(standard.version);
  const pinnedLockVersion = releaseVersionSchema.parse(lockVersion);
  compareVersions(manifests.standard, standardVersion, lockfile, pinnedLockVersion);
  compareVersions(manifests.host, claude.version, manifests.standard, standardVersion);
}

try {
  checkReleaseVersions(process.cwd());
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}

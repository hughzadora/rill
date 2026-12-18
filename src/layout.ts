import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { projectManifestSchema } from "./project-schema";

// The repository layout has one source. The scripts, the manifest reader and
// the toolchain reach for these paths from here, so a move touches this file
// alone. It reads no package, so it stays usable before the workspace is
// built.
const root = resolve(import.meta.dir, "..");
const app = projectManifestSchema.parse(
  JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")),
);
const appCode = app.appMeta.appCode;
if (app.name !== appCode) throw new Error("Root package name must match appMeta.appCode");

export { appCode, root };

export const workspaces = {
  standard: "packages/standard",
  api: "apps/api",
} as const;

export const pluginRoot = `plugins/${appCode}`;
export const marketplaceRoot = ".claude-plugin";

export const manifests = {
  plugin: "plugin.json",
  host: `${pluginRoot}/.claude-plugin/plugin.json`,
  codexPlugin: `${pluginRoot}/.codex-plugin/plugin.json`,
  marketplace: `${marketplaceRoot}/marketplace.json`,
  standard: `${workspaces.standard}/package.json`,
  api: `${workspaces.api}/package.json`,
  project: "package.json",
} as const;

export const lockfile = "bun.lock";
export const bunVersion = ".bun-version";

// `just` cannot import TypeScript, so a recipe reads a path by name:
// `bun src/layout.ts plugin_dir`. The names are the recipe vocabulary, and
// an unknown name fails rather than printing an empty path.
const named: Record<string, string> = {
  plugin_dir: pluginRoot,
  standard_dir: workspaces.standard,
};
if (import.meta.main) {
  const name = process.argv[2];
  const path = name === undefined ? undefined : named[name];
  if (path === undefined) {
    console.error(`unknown layout name: ${name ?? "(missing)"}`);
    process.exit(2);
  }
  console.log(path);
}

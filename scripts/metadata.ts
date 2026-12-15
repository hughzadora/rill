import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { readProject } from "../src/manifest";
import { manifests, pluginRoot } from "../src/layout";

const mode = process.argv[2];
if (mode !== "check" && mode !== "sync") throw new Error("Expected check or sync");
const {
  standard: { APP_SCHEMA },
  release,
} = readProject(process.cwd());
const { features, appCode, description, displayName } = APP_SCHEMA;
const pending = new Map<string, Record<string, unknown>>();
const changed = new Set<string>();

// Several manifests describe the same project, so one file can carry several
// derived fields. Each derivation starts from the pending state.
function derive(file: string, update: (current: Record<string, unknown>) => object) {
  const original = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const next = update(pending.get(file) ?? original) as Record<string, unknown>;
  pending.set(file, next);
  if (!isDeepStrictEqual(original, next)) changed.add(file);
}

function objectField(current: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = current[key];
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

// The project manifest names the project once. Every other manifest derives
// the identity from it instead of repeating the literal.
let identity: { owner: string; url: string } | undefined;
function projectIdentity() {
  if (identity) return identity;
  const { repository } = JSON.parse(readFileSync(manifests.project, "utf8")) as {
    repository?: string;
  };
  const match = /^([\w.-]+)\/[\w.-]+$/.exec(repository ?? "");
  if (!match) throw new Error(`${manifests.project} must declare an owner/project repository`);
  identity = { owner: match[1], url: `https://github.com/${repository}` };
  return identity;
}

function syncVersions() {
  // The root plugin manifest is the one source for the shared version; every
  // other release unit mirrors it.
  if (!features.claudePlugin) return;
  const { version } = release("plugin");
  for (const unit of ["standard"] as const) {
    if (!features[unit]) continue;
    derive(manifests[unit], (current) => ({ ...current, version }));
  }
}

function syncPlugin() {
  if (!features.claudePlugin) return;
  const { marketplace, category } = features.claudePlugin;
  const { name, version } = release("plugin");
  const { owner } = projectIdentity();
  derive(manifests.plugin, (current) => ({
    ...current,
    name,
    description,
    author: { ...objectField(current, "author"), name: owner },
  }));
  derive(manifests.host, (current) => ({
    ...current,
    name,
    version,
    description,
    author: { ...objectField(current, "author"), name: owner },
  }));
  derive(manifests.marketplace, (current) => {
    if (
      !Array.isArray(current.plugins) ||
      current.plugins.length !== 1 ||
      current.plugins[0].source !== `./${pluginRoot}`
    )
      throw new Error("Expected the single local plugin");
    return {
      ...current,
      name: marketplace,
      description: `The complete ${displayName} skill bundle.`,
      owner: { ...objectField(current, "owner"), name: owner },
      plugins: [{ ...current.plugins[0], name, description, category }],
    };
  });
}

function syncRepository() {
  // The plugin manifests publish the project identity, so they derive it from
  // the project manifest instead of carrying their own literal.
  if (features.claudePlugin) {
    const { url } = projectIdentity();
    for (const file of [manifests.plugin, manifests.host])
      derive(file, (current) => ({ ...current, repository: url }));
  }
}

if (features.standard) release("standard");
syncVersions();
syncPlugin();
syncRepository();
if (mode === "check") {
  if (changed.size) throw new Error(`${appCode} metadata drift: ${[...changed].join(", ")}`);
} else
  for (const file of changed) {
    const root = resolve(import.meta.dir, "..");
    const formatted = execFileSync(
      process.execPath,
      [resolve(root, "node_modules/.bin/oxfmt"), "-c", "oxfmt.json", "--stdin-filepath", file],
      { cwd: root, input: JSON.stringify(pending.get(file), null, 2) + "\n" },
    );
    writeFileSync(file, formatted);
  }

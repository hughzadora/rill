import { execFileSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  claudePluginManifestInputSchema,
  claudePluginManifestSchema,
  codexPluginManifestInputSchema,
  codexPluginManifestSchema,
  LEGACY_MARKETPLACE_ARCHIVE_SOURCE,
  marketplaceManifestInputSchema,
  marketplaceManifestSchema,
  sourcePluginManifestInputSchema,
  sourcePluginManifestSchema,
} from "../src/project-schema";
import { manifests, pluginRoot } from "../src/layout";
import { readProject, repositoryIdentity } from "../src/manifest";
import { sourceVersion } from "../src/release-sequence";

const mode = process.argv[2];
if (mode !== "check" && mode !== "sync") throw new Error("Expected check or sync");
const root = process.cwd();
const project = readProject(root);
const { app } = project;
const plugin = app.features.plugin;
if (!plugin) throw new Error("The Rill plugin feature is disabled in appMeta");
const identity = repositoryIdentity(root);
const version = sourceVersion(root);

const iconPath = resolve(root, pluginRoot, plugin.icon.slice(2));
const iconStat = lstatSync(iconPath, { throwIfNoEntry: false });
if (!iconStat?.isFile() || iconStat.isSymbolicLink())
  throw new Error("Codex icon must be a regular file inside the plugin directory");

const skillsRoot = resolve(root, pluginRoot, "skills");
const skillsRootStat = lstatSync(skillsRoot);
if (!skillsRootStat.isDirectory() || skillsRootStat.isSymbolicLink())
  throw new Error("Plugin Skills root must be a real directory inside the plugin source");
const skillPaths = readdirSync(skillsRoot)
  .filter((name) => {
    const directory = lstatSync(join(skillsRoot, name));
    if (!directory.isDirectory() || directory.isSymbolicLink()) return false;
    const skillFile = lstatSync(join(skillsRoot, name, "SKILL.md"), { throwIfNoEntry: false });
    return Boolean(skillFile?.isFile() && !skillFile.isSymbolicLink());
  })
  .sort()
  .map((name) => `./skills/${name}`);
if (skillPaths.length === 0) throw new Error("The plugin must expose at least one Skill");

function mergeNamedRecord(value: unknown, name: string, field: string) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error(`${field} must be an object in the source manifest`);
  return { ...(value as Record<string, unknown>), name };
}

const pending = new Map<string, unknown>();
const changed = new Set<string>();

function derive<Input, Output>(
  file: string,
  inputSchema: { parse(value: unknown): Input },
  outputSchema: { parse(value: unknown): Output },
  update: (current: Input) => unknown,
) {
  const original = JSON.parse(readFileSync(resolve(root, file), "utf8"));
  let next: Output;
  try {
    const current = inputSchema.parse(original);
    next = outputSchema.parse(update(current));
  } catch (error) {
    throw new Error(`Invalid derived manifest ${file} for version ${version}: ${String(error)}`);
  }
  pending.set(file, next);
  if (!isDeepStrictEqual(original, next)) changed.add(file);
}

const identityFields = {
  name: app.appCode,
  description: app.description,
  repository: identity.url,
  license: app.license,
};

// The root package manifest is the sole product metadata source. These files
// are validated, generated host/catalog projections rather than authorities.
derive(manifests.plugin, sourcePluginManifestInputSchema, sourcePluginManifestSchema, (current) => {
  if (current.name !== app.appCode)
    throw new Error("Root plugin identity conflicts with appMeta.appCode");
  const { version: _legacyVersion, ...sourceMetadata } = current;
  return {
    ...sourceMetadata,
    $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
    ...identityFields,
    author: {
      ...mergeNamedRecord(current.author, identity.owner, "author"),
      url: `https://github.com/${identity.owner}`,
    },
  };
});

derive(manifests.host, claudePluginManifestInputSchema, claudePluginManifestSchema, (current) => {
  if (current.name !== app.appCode)
    throw new Error("Claude plugin identity conflicts with appMeta.appCode");
  return {
    ...current,
    ...identityFields,
    displayName: app.displayName,
    homepage: plugin.homepage,
    keywords: plugin.keywords,
    icon: plugin.icon,
    documentationUrl: plugin.documentationUrl,
    supportUrl: plugin.supportUrl,
    version,
    author: {
      ...mergeNamedRecord(current.author, identity.owner, "author"),
      url: `https://github.com/${identity.owner}`,
    },
    skills: skillPaths,
  };
});

derive(
  manifests.codexPlugin,
  codexPluginManifestInputSchema,
  codexPluginManifestSchema,
  (current) => {
    if (current.name !== app.appCode)
      throw new Error("Codex plugin identity conflicts with appMeta.appCode");
    return {
      ...current,
      ...identityFields,
      homepage: plugin.homepage,
      keywords: plugin.keywords,
      version,
      author: {
        ...mergeNamedRecord(current.author, identity.owner, "author"),
        url: `https://github.com/${identity.owner}`,
      },
      interface: {
        ...current.interface,
        displayName: app.displayName,
        shortDescription: plugin.shortDescription,
        longDescription: plugin.longDescription,
        developerName: identity.owner,
        category: plugin.codexCategory,
        capabilities: plugin.capabilities,
        websiteURL: plugin.homepage,
        defaultPrompt: plugin.defaultPrompt,
        brandColor: plugin.brandColor,
        composerIcon: plugin.icon,
        logo: plugin.icon,
      },
      skills: skillPaths,
    };
  },
);

derive(
  manifests.marketplace,
  marketplaceManifestInputSchema,
  marketplaceManifestSchema,
  (previous) => {
    if (previous.name !== plugin.marketplace)
      throw new Error("Marketplace catalog identity conflicts with appMeta.features.plugin");
    if (previous.plugins[0].name !== app.appCode)
      throw new Error("Marketplace plugin identity conflicts with appMeta.appCode");
    const previousSource = previous.plugins[0].source;
    const expectedSource = `./${pluginRoot}`;
    const legacySource =
      typeof previousSource === "object" &&
      previousSource.source === LEGACY_MARKETPLACE_ARCHIVE_SOURCE.source &&
      previousSource.url === LEGACY_MARKETPLACE_ARCHIVE_SOURCE.url;
    if (previousSource !== expectedSource && !legacySource)
      throw new Error(
        "Marketplace plugin source is neither the known legacy archive nor canonical path",
      );
    const owner = mergeNamedRecord(previous.owner, identity.owner, "Marketplace owner");
    return {
      ...previous,
      name: plugin.marketplace,
      owner,
      description: `${app.displayName} skills for Claude Code and Codex.`,
      plugins: [
        {
          ...previous.plugins[0],
          name: app.appCode,
          source: expectedSource,
          description: app.description,
          category: plugin.category,
        },
      ],
    };
  },
);

if (mode === "check") {
  if (changed.size) throw new Error(`${app.appCode} metadata drift: ${[...changed].join(", ")}`);
} else {
  for (const file of changed) {
    const formatted = execFileSync(
      process.execPath,
      [resolve(root, "node_modules/.bin/oxfmt"), "-c", "oxfmt.json", "--stdin-filepath", file],
      { cwd: root, input: JSON.stringify(pending.get(file), null, 2) + "\n" },
    );
    writeFileSync(resolve(root, file), formatted);
  }
}

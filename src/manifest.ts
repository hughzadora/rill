import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { manifests } from "./layout";
import { sourceVersion } from "./release-sequence";
import {
  apiPackageManifestSchema,
  claudePluginManifestSchema,
  codexPluginManifestSchema,
  projectManifestSchema,
  sourcePluginManifestSchema,
  standardPackageManifestSchema,
  type ProjectFeatures,
} from "./project-schema";

type AppSchema = Readonly<{
  description: string;
  displayName: string;
  license: string;
  appCode: string;
  features: Readonly<ProjectFeatures>;
}>;

function immutable<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) immutable(item);
    Object.freeze(value);
  }
  return value;
}

function readJson(root: string, file: string): unknown {
  return JSON.parse(readFileSync(resolve(root, file), "utf8"));
}

export function readProject(root: string) {
  const manifest = projectManifestSchema.parse(readJson(root, manifests.project));
  const app: AppSchema = immutable({
    description: manifest.description,
    displayName: manifest.appMeta.displayName,
    license: manifest.license,
    appCode: manifest.appMeta.appCode,
    features: manifest.appMeta.features,
  });
  if (manifest.name !== app.appCode) throw new Error("Root name must match appCode");

  const units = {
    plugin: app.features.plugin && manifests.plugin,
    standard: app.features.standard && manifests.standard,
  };

  function release(unit: keyof typeof units) {
    const file = units[unit];
    if (!file) throw new Error(`Disabled release unit: ${unit}`);
    const version = sourceVersion(root);

    if (unit === "plugin") {
      const source = sourcePluginManifestSchema.parse(readJson(root, manifests.plugin));
      const claude = claudePluginManifestSchema.parse(readJson(root, manifests.host));
      const codex = codexPluginManifestSchema.parse(readJson(root, manifests.codexPlugin));
      if ([source, claude, codex].some((item) => item.name !== app.appCode))
        throw new Error("Plugin manifest identity does not match appMeta.appCode");
      if (claude.version !== version)
        throw new Error(`Claude manifest version must match the derived source version ${version}`);
      if (codex.version !== undefined && codex.version !== version)
        throw new Error(
          `Optional Codex manifest version must match the derived source version ${version}`,
        );
      return { name: app.appCode, version };
    }

    const standard = standardPackageManifestSchema.parse(readJson(root, file));
    if (standard.version !== undefined && standard.version !== version)
      throw new Error(`Standard manifest version must match the derived source version ${version}`);
    return { name: standard.name, version };
  }

  function toolPins() {
    if (!manifest.packageManager) throw new Error("packageManager is required");
    if (!manifest.devDependencies) throw new Error("devDependencies are required");
    const runtime = manifest.packageManager.split("@")[0];
    if (!runtime) throw new Error("packageManager must name a runtime");
    return { runtime, packages: Object.entries(manifest.devDependencies) };
  }

  function apiPins() {
    if (!app.features.api) return;
    const deps = apiPackageManifestSchema.parse(readJson(root, manifests.api)).dependencies;
    const standardDeps = standardPackageManifestSchema.parse(
      readJson(root, manifests.standard),
    ).dependencies;
    return {
      standardZod: standardDeps.zod,
      zod: deps.zod,
      hono: deps.hono,
      openapi: deps["@hono/zod-openapi"],
    };
  }

  return { app, release, toolPins, apiPins };
}

export function repositoryIdentity(root: string) {
  const { repository } = projectManifestSchema.parse(readJson(root, manifests.project));
  const [owner, name] = repository.split("/");
  if (!owner || !name) throw new Error(`${manifests.project} must declare owner/repository`);
  return { owner, name, slug: repository, url: `https://github.com/${repository}` };
}

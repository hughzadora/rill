import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { manifests } from "./layout";

type Feature<T> = false | T;

export type ProjectFeatures = {
  web: boolean;
  api: Feature<{ prefix: string }>;
  storage: Feature<{ prefix: string }>;
  pagination: Feature<{ pageSize: number }>;
  cli: Feature<{ binaries: string[] }>;
  claudePlugin: Feature<{ marketplace: string; category: string }>;
  standard: boolean;
};

type AppSchema = Readonly<{
  description: string;
  displayName: string;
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

const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const pathSegment = /^(?:\/[a-zA-Z0-9_-]+)+$/;

function text(value: unknown, name: string) {
  if (typeof value !== "string") throw new Error(`${name} must be a string`);
  const trimmed = value.trim();
  if (!trimmed || /\p{Cc}/u.test(trimmed)) throw new Error(`${name} must be non-empty text`);
  return trimmed;
}

function slugText(value: unknown, name: string) {
  const result = text(value, name);
  if (!slug.test(result)) throw new Error(`${name} must be a slug`);
  return result;
}

function record(value: unknown, name: string) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`${name} must be an object`);
  return value as Record<string, unknown>;
}

function strictKeys(input: Record<string, unknown>, name: string, keys: string[]) {
  for (const key of Object.keys(input)) {
    if (!keys.includes(key)) throw new Error(`${name} has unknown field ${key}`);
  }
}

function feature<T>(value: unknown, name: string, parse: (input: Record<string, unknown>) => T) {
  return value === false ? false : parse(record(value, `appMeta.features.${name}`));
}

function parseFeatures(value: unknown): ProjectFeatures {
  const input = record(value, "appMeta.features");
  strictKeys(input, "appMeta.features", [
    "web",
    "api",
    "storage",
    "pagination",
    "cli",
    "claudePlugin",
    "standard",
  ]);
  const flag = (name: string) => {
    if (typeof input[name] !== "boolean")
      throw new Error(`appMeta.features.${name} must be boolean`);
    return input[name] as boolean;
  };
  return {
    web: flag("web"),
    api: feature(input.api, "api", (api) => {
      strictKeys(api, "appMeta.features.api", ["prefix"]);
      const prefix = text(api.prefix, "appMeta.features.api.prefix");
      if (!pathSegment.test(prefix))
        throw new Error("appMeta.features.api.prefix must be absolute path segments");
      return { prefix };
    }),
    storage: feature(input.storage, "storage", (storage) => {
      strictKeys(storage, "appMeta.features.storage", ["prefix"]);
      return { prefix: slugText(storage.prefix, "appMeta.features.storage.prefix") };
    }),
    pagination: feature(input.pagination, "pagination", (pagination) => {
      strictKeys(pagination, "appMeta.features.pagination", ["pageSize"]);
      if (!Number.isSafeInteger(pagination.pageSize) || Number(pagination.pageSize) <= 0)
        throw new Error("appMeta.features.pagination.pageSize must be positive");
      return { pageSize: Number(pagination.pageSize) };
    }),
    cli: feature(input.cli, "cli", (cli) => {
      strictKeys(cli, "appMeta.features.cli", ["binaries"]);
      if (!Array.isArray(cli.binaries) || cli.binaries.length === 0)
        throw new Error("appMeta.features.cli.binaries must be unique names");
      const binaries = cli.binaries.map((name, index) =>
        slugText(name, `appMeta.features.cli.binaries[${index}]`),
      );
      if (new Set(binaries).size !== binaries.length)
        throw new Error("appMeta.features.cli.binaries must be unique names");
      return { binaries };
    }),
    claudePlugin: feature(input.claudePlugin, "claudePlugin", (plugin) => {
      strictKeys(plugin, "appMeta.features.claudePlugin", ["marketplace", "category"]);
      return {
        marketplace: slugText(plugin.marketplace, "appMeta.features.claudePlugin.marketplace"),
        category: slugText(plugin.category, "appMeta.features.claudePlugin.category"),
      };
    }),
    standard: flag("standard"),
  };
}

export function readProject(root: string) {
  const read = (file: string) => JSON.parse(readFileSync(resolve(root, file), "utf8"));
  const manifest = record(read(manifests.project), manifests.project);
  const meta = record(manifest.appMeta, "appMeta");
  strictKeys(meta, "appMeta", ["displayName", "appCode", "features"]);
  const app: AppSchema = immutable({
    description: text(manifest.description, "description"),
    displayName: text(meta.displayName, "appMeta.displayName"),
    appCode: slugText(meta.appCode, "appMeta.appCode"),
    features: parseFeatures(meta.features),
  });
  if (manifest.name !== app.appCode) throw new Error("Root name must match appCode");
  const units = {
    plugin: app.features.claudePlugin && manifests.plugin,
    standard: app.features.standard && manifests.standard,
  };
  function release(unit: keyof typeof units) {
    const file = units[unit];
    if (!file) throw new Error(`Disabled release unit: ${unit}`);
    const { name, version } = record(read(file), file);
    if (typeof name !== "string" || !name || typeof version !== "string" || !version)
      throw new Error(`Missing release identity: ${file}`);
    return { name: unit === "plugin" ? app.appCode : name, version };
  }
  function toolPins() {
    const dependencies = record(manifest.devDependencies, "devDependencies");
    return {
      runtime: text(manifest.packageManager, "packageManager").split("@")[0] as string,
      packages: Object.entries(dependencies) as Array<[string, string]>,
    };
  }
  function apiPins() {
    if (!app.features.api) return;
    const deps = record(read(manifests.api).dependencies, `${manifests.api} dependencies`);
    const standardDeps = record(
      record(read(manifests.standard), manifests.standard).dependencies,
      `${manifests.standard} dependencies`,
    );
    return {
      standardZod: String(standardDeps.zod),
      zod: String(deps.zod),
      hono: String(deps.hono),
      openapi: String(deps["@hono/zod-openapi"]),
    };
  }
  return { app, release, toolPins, apiPins };
}

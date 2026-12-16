import { z } from "zod";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { manifests } from "./layout";
import { sequence } from "./release-sequence";

const text = z
  .string()
  .trim()
  .min(1)
  .regex(/^[^\p{Cc}]+$/u);
const slug = text.regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const pathSegment = text.regex(/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/);
const disabled = z.literal(false);
const features = z.strictObject({
  web: z.boolean(),
  api: z.union([disabled, z.strictObject({ prefix: pathSegment })]),
  storage: z.union([disabled, z.strictObject({ prefix: slug })]),
  pagination: z.union([disabled, z.strictObject({ pageSize: z.int().positive() })]),
  cli: z.union([
    disabled,
    z.strictObject({
      binaries: z
        .array(slug)
        .min(1)
        .refine((names) => new Set(names).size === names.length),
    }),
  ]),
  claudePlugin: z.union([disabled, z.strictObject({ marketplace: slug, category: slug })]),
  standard: z.boolean(),
});
const appMeta = z.strictObject({ displayName: text, appCode: slug, features });
const stringMap = z.record(z.string(), z.string());
const rootPackage = z.strictObject({
  name: text,
  private: z.literal(true),
  description: text,
  repository: text.optional(),
  appMeta,
  type: z.enum(["module", "commonjs"]).optional(),
  packageManager: text.optional(),
  workspaces: z.array(text).optional(),
  scripts: stringMap.optional(),
  dependencies: stringMap.optional(),
  devDependencies: stringMap.optional(),
  engines: stringMap.optional(),
  license: text.optional(),
});
const releaseIdentity = z.object({ name: text, version: text.optional() });
const packageDependencies = z.object({ dependencies: stringMap });

type ProjectFeatures = z.infer<typeof features>;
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

function readJson(root: string, file: string): unknown {
  return JSON.parse(readFileSync(resolve(root, file), "utf8"));
}

export function readProject(root: string) {
  const manifest = rootPackage.parse(readJson(root, manifests.project));
  const app: AppSchema = immutable({
    description: manifest.description,
    displayName: manifest.appMeta.displayName,
    appCode: manifest.appMeta.appCode,
    features: manifest.appMeta.features,
  });
  if (manifest.name !== app.appCode) throw new Error("Root name must match appCode");
  const units = {
    plugin: app.features.claudePlugin && manifests.plugin,
    standard: app.features.standard && manifests.standard,
  };
  function release(unit: keyof typeof units) {
    const file = units[unit];
    if (!file) throw new Error(`Disabled release unit: ${unit}`);
    const { name, version: packagedVersion } = releaseIdentity.parse(readJson(root, file));
    const commit = packagedVersion
      ? undefined
      : execFileSync("git", ["-C", root, "rev-parse", "HEAD"], {
          encoding: "utf8",
        }).trim();
    const version = packagedVersion ?? sequence(root, commit!).at(-1)?.version ?? "0.1.0";
    return { name: unit === "plugin" ? app.appCode : name, version };
  }
  function toolPins() {
    if (!manifest.packageManager) throw new Error("packageManager is required");
    if (!manifest.devDependencies) throw new Error("devDependencies are required");
    return {
      runtime: manifest.packageManager.split("@")[0] as string,
      packages: Object.entries(manifest.devDependencies),
    };
  }
  function apiPins() {
    if (!app.features.api) return;
    const deps = packageDependencies.parse(readJson(root, manifests.api)).dependencies;
    const standardDeps = packageDependencies.parse(readJson(root, manifests.standard)).dependencies;
    return {
      standardZod: standardDeps.zod,
      zod: deps.zod,
      hono: deps.hono,
      openapi: deps["@hono/zod-openapi"],
    };
  }
  return { app, release, toolPins, apiPins };
}

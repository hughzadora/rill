import { z } from "zod";

const text = z
  .string()
  .trim()
  .min(1)
  .regex(/^[^\p{Cc}]+$/u);
const slugSchema = text.regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const pathSegment = text.regex(/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/);
const disabled = z.literal(false);

const pluginFeatureSchema = z.strictObject({
  marketplace: slugSchema,
  category: slugSchema,
  codexCategory: text,
  shortDescription: text,
  longDescription: text,
});

const projectFeaturesSchema = z.strictObject({
  web: z.boolean(),
  api: z.union([disabled, z.strictObject({ prefix: pathSegment })]),
  storage: z.union([disabled, z.strictObject({ prefix: slugSchema })]),
  pagination: z.union([disabled, z.strictObject({ pageSize: z.int().positive() })]),
  cli: z.union([
    disabled,
    z.strictObject({
      binaries: z
        .array(slugSchema)
        .min(1)
        .refine((names) => new Set(names).size === names.length),
    }),
  ]),
  plugin: z.union([disabled, pluginFeatureSchema]),
  standard: z.boolean(),
});

const repository = text.regex(/^[\w.-]+\/[\w.-]+$/);

export const projectManifestSchema = z.strictObject({
  name: slugSchema,
  private: z.literal(true),
  description: text,
  repository,
  appMeta: z.strictObject({
    displayName: text,
    appCode: slugSchema,
    features: projectFeaturesSchema,
  }),
  type: z.enum(["module", "commonjs"]).optional(),
  packageManager: z
    .string()
    .regex(/^bun@\d+\.\d+\.\d+$/)
    .optional(),
  workspaces: z.array(text).optional(),
  scripts: z.record(z.string(), z.string()).optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
  devDependencies: z.record(z.string(), z.string()).optional(),
  engines: z.record(z.string(), z.string()).optional(),
  license: text,
});

export const RELEASE_VERSION_PATTERN = /^0\.1\.[1-9]\d*$/;
export const releaseVersionSchema = z.string().regex(RELEASE_VERSION_PATTERN);
const skillPathSchema = z.string().regex(/^\.\/skills\/[a-z][a-z0-9-]*$/);
const skillPathsSchema = z
  .array(skillPathSchema)
  .min(1)
  .refine((paths) => new Set(paths).size === paths.length);

const authorSchema = z.strictObject({ name: text });
const pluginIdentityFields = {
  name: slugSchema,
  description: text,
  author: authorSchema,
  repository: z.url(),
  license: text,
};

export const sourcePluginManifestInputSchema = z.strictObject({
  $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"),
  name: slugSchema,
  version: z.string().optional(),
  description: text,
  author: authorSchema,
  repository: z.url(),
  license: text,
});

export const sourcePluginManifestSchema = z.strictObject({
  $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"),
  ...pluginIdentityFields,
});

export const claudePluginManifestInputSchema = z.strictObject({
  ...pluginIdentityFields,
  version: z.string().optional(),
  skills: skillPathsSchema.optional(),
});

export const claudePluginManifestSchema = z.strictObject({
  ...pluginIdentityFields,
  version: releaseVersionSchema,
  skills: skillPathsSchema,
});

const codexInterfaceSchema = z.strictObject({
  displayName: text,
  shortDescription: text,
  longDescription: text,
  developerName: text,
  category: text,
});

export const codexPluginManifestInputSchema = z.strictObject({
  ...pluginIdentityFields,
  version: z.string().optional(),
  interface: codexInterfaceSchema,
  skills: z.union([skillPathsSchema, z.literal("./skills/")]),
});

// Workspace Admin requires a version in the native Codex plugin manifest even
// though the local Codex CLI can parse manifests without one.
export const codexPluginManifestSchema = z.strictObject({
  ...pluginIdentityFields,
  version: releaseVersionSchema,
  interface: codexInterfaceSchema,
  skills: skillPathsSchema,
});

export const apiPackageManifestSchema = z.strictObject({
  name: z.literal("@rill/api"),
  private: z.literal(true),
  type: z.literal("module"),
  scripts: z.record(z.string(), z.string()),
  dependencies: z.strictObject({
    "@hono/zod-openapi": text,
    "@rill/standard": z.literal("workspace:*"),
    hono: text,
    zod: text,
  }),
});

export const standardPackageManifestSchema = z.strictObject({
  name: z.literal("@rill/standard"),
  version: z.string().optional(),
  license: text,
  files: z.array(text),
  type: z.literal("module"),
  exports: z.record(z.string(), z.unknown()),
  scripts: z.record(z.string(), z.string()),
  dependencies: z.record(z.string(), z.string()),
});

export const LEGACY_MARKETPLACE_ARCHIVE_SOURCE = {
  source: "archive",
  url: "https://github.com/hughzadora/rill/releases/latest/download/rill-plugin.zip",
} as const;

const marketplacePluginSourceSchema = z.union([
  z.string().regex(/^\.\/plugins\/[a-z][a-z0-9-]*$/),
  z.strictObject({
    source: z.literal("archive"),
    url: z.literal(LEGACY_MARKETPLACE_ARCHIVE_SOURCE.url),
  }),
]);

export const marketplaceManifestInputSchema = z.strictObject({
  name: slugSchema,
  owner: z.strictObject({ name: text }),
  description: text,
  plugins: z.tuple([
    z.strictObject({
      name: slugSchema,
      source: marketplacePluginSourceSchema,
      description: text,
      category: slugSchema,
    }),
  ]),
});

export const marketplaceManifestSchema = z.strictObject({
  name: slugSchema,
  owner: z.strictObject({ name: text }),
  description: text,
  plugins: z.tuple([
    z.strictObject({
      name: slugSchema,
      source: z.string().regex(/^\.\/plugins\/[a-z][a-z0-9-]*$/),
      description: text,
      category: slugSchema,
    }),
  ]),
});

export type ProjectFeatures = z.infer<typeof projectFeaturesSchema>;

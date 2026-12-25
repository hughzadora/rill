import { globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import rootPackage from "./package.json" with { type: "json" };

const workspaces = rootPackage.workspaces
  .flatMap((pattern) => globSync(`${pattern}/package.json`, { cwd: import.meta.dirname }))
  .map((manifest) => ({
    path: dirname(manifest).replaceAll("\\", "/"),
    package: JSON.parse(readFileSync(resolve(import.meta.dirname, manifest), "utf8")),
  }));

// Cross-workspace imports must use the declared canonical package name and its public export.
// Peer-only declarations do not add upstream transit edges to Turbo's task graph.
const declaredWorkspaceRules = workspaces.flatMap((workspace) => {
  const declared = {
    ...workspace.package.dependencies,
    ...workspace.package.devDependencies,
    ...workspace.package.optionalDependencies,
  };
  const undeclared = workspaces.filter(
    (other) => other.path !== workspace.path && !Object.hasOwn(declared, other.package.name),
  );
  return undeclared.length === 0
    ? []
    : [
        {
          name: `no-undeclared-workspace-${workspace.package.name}`,
          severity: "error",
          from: { path: `^${RegExp.escape(workspace.path)}/(src|test)/` },
          to: { path: undeclared.map((other) => `^${RegExp.escape(other.path)}/(src|test)/`) },
        },
      ];
});

export default {
  forbidden: [
    ...declaredWorkspaceRules,
    {
      name: "no-circular-dependencies",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-production-imports-from-tests",
      severity: "error",
      from: { path: "^examples/[^/]+/src/" },
      to: { path: "^(examples/[^/]+/test|test)/" },
    },
    {
      name: "no-cross-workspace-private-imports",
      severity: "error",
      from: { path: "^examples/([^/]+)/(src|test)/" },
      to: { path: "^examples/[^/]+/src/(?!index\\.ts$)", pathNot: "^examples/$1/" },
    },
    {
      name: "no-cross-workspace-relative-imports",
      severity: "error",
      from: { path: "^examples/([^/]+)/(src|test)/" },
      to: {
        path: "^examples/[^/]+/(src|test)/",
        pathNot: "^examples/$1/",
        dependencyTypes: ["local"],
      },
    },
  ],
  options: {
    parser: "swc",
    includeOnly: { path: "^(examples/[^/]+/(src|test)|test)/" },
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: { exportsFields: ["exports"] },
  },
};

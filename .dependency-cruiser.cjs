module.exports = {
  forbidden: [
    {
      name: "no-circular-dependencies",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-production-imports-from-tests-or-scripts",
      severity: "error",
      from: { path: "^(|(?:packages|apps)/[^/]+/)(src|bin)/" },
      to: { path: "^(|(?:packages|apps)/[^/]+/)(test|scripts)/" },
    },
  ],
  options: {
    parser: "swc",
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: { exportsFields: ["exports"] },
  },
};

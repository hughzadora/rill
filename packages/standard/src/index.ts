import { z } from "zod";

export const mandatoryTools = Object.freeze([
  "bun",
  "uv",
  "just",
  "turbo",
  "dependency-cruiser",
  "knip",
  "semgrep",
  "lefthook",
  "commitlint",
  "rumdl",
  "typos",
  "tombi",
  "tsrs",
  "oxlint",
  "oxfmt",
  "gitleaks",
  "shellcheck",
  "editorconfig-checker",
] as const);

export const ToolchainSchema = z
  .strictObject({
    tools: z.array(z.string().trim().min(1)),
    compiledDistribution: z.boolean(),
    pythonSource: z.boolean(),
  })
  .superRefine(({ tools, compiledDistribution, pythonSource }, ctx) => {
    if (tools.includes("mise"))
      ctx.addIssue({ code: "custom", path: ["tools"], message: "mise is not supported" });
    const required: string[] = [...mandatoryTools];
    if (compiledDistribution) required.push("tsdown");
    if (pythonSource) required.push("ruff");
    for (const name of required) {
      if (!tools.includes(name))
        ctx.addIssue({ code: "custom", path: ["tools"], message: `Missing ${name}` });
    }
  });
export type Toolchain = z.infer<typeof ToolchainSchema>;

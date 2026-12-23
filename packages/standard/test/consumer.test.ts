import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { getVersion } from "../../../src/app";

const workspace = resolve(import.meta.dir, "..");
function bun(cwd: string, ...args: string[]) {
  execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
}

function pack(root: string, name: string) {
  const stage = join(root, name);
  mkdirSync(stage);
  const manifest = JSON.parse(readFileSync(join(workspace, "package.json"), "utf8"));
  manifest.version = getVersion("standard");
  writeFileSync(join(stage, "package.json"), JSON.stringify(manifest, null, 2));
  copyFileSync(join(workspace, "LICENSE"), join(stage, "LICENSE"));
  copyFileSync(join(workspace, "documentation.md"), join(stage, "documentation.md"));
  copyFileSync(join(workspace, "core-toolchain.json"), join(stage, "core-toolchain.json"));
  cpSync(join(workspace, "templates"), join(stage, "templates"), { recursive: true });
  bun(workspace, "run", "build", "--out-dir", join(stage, "dist"));
  for (const file of ["index.mjs", "index.d.mts"]) {
    expect(readFileSync(join(stage, "dist", file))).toEqual(
      readFileSync(join(workspace, "dist", file)),
    );
  }
  const archive = join(root, `${name}.tgz`);
  bun(stage, "pm", "pack", "--ignore-scripts", "--filename", archive);
  return archive;
}

test("clean builds produce identical archives and work outside the workspace", () => {
  const root = mkdtempSync(join(tmpdir(), "standard-"));
  try {
    const archive = pack(root, "first");
    expect(readFileSync(pack(root, "second"))).toEqual(readFileSync(archive));
    const real = pack(root, "workspace");
    expect(readFileSync(real)).toEqual(readFileSync(archive));
    const manifest = JSON.parse(
      execFileSync("tar", ["-xOzf", real, "package/package.json"], { encoding: "utf8" }),
    );
    expect(Object.keys(manifest).sort()).toEqual([
      "dependencies",
      "exports",
      "files",
      "license",
      "name",
      "scripts",
      "type",
      "version",
    ]);
    expect(Object.keys(manifest.dependencies).sort()).toEqual([
      "@commitlint/config-conventional",
      "zod",
    ]);
    expect(Object.keys(manifest.scripts).sort()).toEqual(["build", "test", "typecheck"]);
    console.log(
      "Standard SHA256",
      new Bun.CryptoHasher("sha256").update(readFileSync(archive)).digest("hex"),
    );
    expect(
      execFileSync("tar", ["-tzf", archive], { encoding: "utf8" }).trim().split("\n").sort(),
    ).toEqual([
      "package/LICENSE",
      "package/core-toolchain.json",
      "package/dist/index.d.mts",
      "package/dist/index.mjs",
      "package/documentation.md",
      "package/package.json",
      "package/templates/readme.md",
      "package/templates/repository-index.md",
    ]);
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ private: true, dependencies: { "@rill/standard": "file:./first.tgz" } }),
    );
    bun(root, "install", "--ignore-scripts");
    writeFileSync(
      join(root, "probe.ts"),
      `
      import * as standard from "@rill/standard";
      import type { StandardEvidence } from "@rill/standard";
      const report: StandardEvidence = standard.StandardEvidenceSchema.parse({
        candidate: "consumer-sha",
        contract: {
          coreToolchain: { profiles: [], pins: standard.coreToolchainContract.common },
          commitPolicy: {
            style: "conventional-commits",
            configPath: "commitlint.config.mjs",
            requiredBodySections: ["Why", "How"],
            hookEnforcement: "lefthook commit-msg",
            hostedEnforcement: "GitHub CI",
          },
          documentation: {
            readme: "README.md",
            aboutHeading: "About",
            acknowledgmentsHeading: "Acknowledgments",
            repositoryIndex: "INDEX.md",
            authoritativeDocs: ["docs/design.md"],
            languageMirrors: [],
            tableOfContents: "required",
            formatChecks: ["rumdl"],
            linkChecks: ["rumdl"],
          },
          metrics: {
            startedAt: "2026-12-21T00:00:00.000Z",
            completedAt: null,
            elapsedMinutes: null,
            ownerInterventions: 0,
            retryCount: 0,
            reworkCount: 0,
            qualityChecks: { required: 1, passed: 1, failed: 0, skipped: 0 },
            acceptedFeatures: 1,
            maintenanceBurden: "unknown",
          },
        },
        outcomes: {
          correctness: {
            status: "verified",
            implementation: "Consumer-native test suite",
            verification: "Hosted CI",
            evidence: ["run-123"],
          },
        },
      });
      if (!standard.StandardEvidenceSchema || !standard.DocumentationContractSchema || !standard.commitlintConfig || !standard.checkRebuildGate || !standard.RebuildEvidenceSchema) throw Error("missing Standard exports");
      if (report.outcomes.correctness.status !== "verified") throw Error("invalid evidence");
      if (!standard.checkCoreToolchain(report.contract.coreToolchain).required.includes("bun"))
        throw Error("missing inherited Bun");
      let missingCore = false;
      try { standard.checkCoreToolchain({ profiles: [], pins: { node: "24.0.0" } }); }
      catch { missingCore = true; }
      if (!missingCore) throw Error("substitute runtime accepted");
      const old = { commit: "a".repeat(40), files: { "legacy": "b".repeat(40) } };
      const next = { commit: "c".repeat(40), files: {} };
      const structure = {
        baseline: old.commit, candidate: next.commit,
        artifacts: { legacy: { action: "remove", rationale: "retired command" } },
      };
      if (standard.checkRebuildGate(structure, old, next, { kind: "whole-product" }).covered !== 1) throw Error("invalid rebuild gate");
      let rejected = false;
      try { standard.checkRebuildGate(structure, old, { ...next, files: { copy: old.files.legacy } }, { kind: "whole-product" }); }
      catch { rejected = true; }
      if (!rejected) throw Error("legacy copy was accepted");
    `,
    );
    bun(root, "probe.ts");
    bun(
      root,
      resolve(workspace, "../../node_modules/.bin/tsrs"),
      "--strict",
      "--noEmit",
      "--module",
      "preserve",
      "--target",
      "es2022",
      "probe.ts",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 60000);

import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
    expect(Object.keys(manifest.dependencies)).toEqual(["zod"]);
    expect(Object.keys(manifest.scripts).sort()).toEqual(["build", "test", "typecheck"]);
    console.log(
      "Standard SHA256",
      new Bun.CryptoHasher("sha256").update(readFileSync(archive)).digest("hex"),
    );
    expect(
      execFileSync("tar", ["-tzf", archive], { encoding: "utf8" }).trim().split("\n").sort(),
    ).toEqual([
      "package/LICENSE",
      "package/dist/index.d.mts",
      "package/dist/index.mjs",
      "package/package.json",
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
        outcomes: {
          correctness: {
            status: "verified",
            implementation: "Consumer-native test suite",
            verification: "Hosted CI",
            evidence: ["run-123"],
          },
        },
      });
      if (Object.keys(standard).sort().join() !== "OutcomeEvidenceSchema,StandardEvidenceSchema") throw Error("unexpected exports");
      if (report.outcomes.correctness.status !== "verified") throw Error("invalid evidence");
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

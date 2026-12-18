import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { standardPackageManifestSchema, releaseVersionSchema } from "../src/project-schema";
import { sourceVersion } from "../src/release-sequence";
import { workspaces } from "../src/layout";

const [destination] = process.argv.slice(2);
if (process.argv.length !== 3 || !destination)
  throw new Error("Usage: just standard-pack <destination>");

const root = process.cwd();
const version = releaseVersionSchema.parse(sourceVersion(root));
const stage = mkdtempSync(join(tmpdir(), "rill-standard-pack-"));
try {
  execFileSync("cp", ["-a", `${resolve(root, workspaces.standard)}/.`, stage]);
  const packagePath = join(stage, "package.json");
  const manifest = standardPackageManifestSchema.parse(
    JSON.parse(readFileSync(packagePath, "utf8")),
  );
  writeFileSync(packagePath, JSON.stringify({ ...manifest, version }, null, 2) + "\n");
  standardPackageManifestSchema.parse(JSON.parse(readFileSync(packagePath, "utf8")));
  execFileSync(
    process.execPath,
    ["pm", "pack", "--ignore-scripts", "--filename", resolve(destination)],
    {
      cwd: stage,
      stdio: "inherit",
    },
  );
} finally {
  rmSync(stage, { recursive: true, force: true });
}

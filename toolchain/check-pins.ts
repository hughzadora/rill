import { readFileSync } from "node:fs";
import { readProject } from "../src/manifest";
import { bunVersion } from "../src/layout";
import versions from "./versions.json";

const project = readProject(process.cwd());
const { packages } = project.toolPins();

function requireExact(name: string, version: unknown) {
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) {
    throw new Error(`${name} must have an exact version, got ${version}`);
  }
}

function requireChecksum(tool: string, checksum: unknown) {
  if (typeof checksum !== "string" || !/^[0-9a-f]{64}$/.test(checksum)) {
    throw new Error(`${tool} must have a 64-hex-digit SHA-256, got ${checksum}`);
  }
}

// The Bun runtime version has one source: .bun-version. The type package and
// the packageManager pin must name it rather than drift on their own.
const bun = readFileSync(bunVersion, "utf8").trim();
for (const [name, version] of packages) {
  requireExact(name, version);
  if (name === "bun-types" && version !== bun) {
    throw new Error(`bun-types must match .bun-version ${bun}, got ${version}`);
  }
  const installed = JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8"));
  if (installed.version !== version)
    throw new Error(`${name}: expected ${version}, run just install`);
  console.log(`${name} ${version}`);
}

const pins: Record<string, unknown> = versions;
for (const [name, version] of Object.entries(pins)) {
  if (name.endsWith("-sha256")) requireChecksum(name, version);
  else requireExact(name, version);
}
for (const tool of ["actionlint", "editorconfig-checker", "gitleaks", "shellcheck"]) {
  const key = `${tool}-linux-amd64-sha256`;
  requireChecksum(key, pins[key]);
}

const api = project.apiPins();
if (api) {
  requireExact("zod", api.zod);
  requireExact("hono", api.hono);
  requireExact("@hono/zod-openapi", api.openapi);
}

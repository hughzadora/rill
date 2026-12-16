import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import {
  appCode,
  bunVersion,
  lockfile,
  manifests,
  marketplaceRoot,
  pluginRoot,
  workspaces,
} from "../src/layout";

const standard = workspaces.standard;
const plugin = pluginRoot;
const [source, output, version] = process.argv.slice(2);
if (
  process.argv.length !== 5 ||
  !/^[0-9a-f]{40}$/.test(source ?? "") ||
  !output ||
  !/^0\.1\.[1-9]\d*$/.test(version ?? "")
) {
  throw new Error("Usage: just release-package <full-source-commit> <new-directory> <0.1.N>");
}

function git(...args: string[]) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

const commit = git("rev-parse", "--verify", `${source}^{commit}`);
if (commit !== source) throw new Error(`Expected the source commit itself, got ${commit}`);
const expectedBun = git("show", `${commit}:${bunVersion}`);
if (Bun.version !== expectedBun) throw new Error(`Expected Bun ${expectedBun}, got ${Bun.version}`);
const tree = git("rev-parse", `${commit}^{tree}`);
const destination = resolve(output);
const stage = mkdtempSync(join(tmpdir(), "rill-release-"));
const archives = join(stage, "archives");
const root = join(stage, "source");

function bun(cwd: string, ...args: string[]) {
  execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
}

function manifest(path: string) {
  const data = JSON.parse(readFileSync(join(root, path), "utf8"));
  if (typeof data.version !== "string" || data.version !== version) {
    throw new Error(`Invalid release version in ${path}`);
  }
  return data;
}

function asset(name: string) {
  const bytes = readFileSync(join(archives, name));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { name, sha256, size: bytes.length };
}

function pack(unit: "standard") {
  manifest(manifests[unit]);
  const before = new Set(readdirSync(archives));
  bun(
    join(root, workspaces[unit]),
    "pm",
    "pack",
    "--ignore-scripts",
    "--destination",
    archives,
    "--quiet",
  );
  const created = readdirSync(archives).filter((file) => !before.has(file));
  if (created.length !== 1) throw new Error(`Expected one archive from ${unit}`);
  return asset(created[0]);
}

// Bun preserves file permissions in tar headers, including generated declarations.
const priorMask = process.umask(0o002);
// The source commit's own time stamps both archives, so a rebuild of the same
// commit reproduces the same bytes instead of depending on when it ran.
const mtime = git("show", "-s", "--format=%cI", commit);
try {
  mkdirSync(root);
  mkdirSync(archives);
  const archiveArgs = ["-c", "tar.umask=0002", "archive", `--mtime=${mtime}`];
  execFileSync("tar", ["-xpf", "-", "-C", root], {
    input: execFileSync("git", [...archiveArgs, tree], { maxBuffer: 64 * 1024 * 1024 }),
  });
  for (const path of [manifests.plugin, manifests.host, manifests.standard]) {
    const file = join(root, path);
    const data = JSON.parse(readFileSync(file, "utf8"));
    data.version = version;
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  }
  const marketplacePath = join(root, marketplaceRoot, "marketplace.json");
  const marketplace = JSON.parse(readFileSync(marketplacePath, "utf8")) as {
    plugins: Array<{ source: string | { source: string; url: string } }>;
  };
  marketplace.plugins[0]!.source = `./${plugin}`;
  writeFileSync(marketplacePath, JSON.stringify(marketplace, null, 2) + "\n");
  const lock = join(root, lockfile);
  const data = Bun.JSON5.parse(readFileSync(lock, "utf8")) as {
    workspaces: Record<string, { version: string }>;
  };
  for (const path of [standard]) data.workspaces[path].version = version;
  writeFileSync(lock, JSON.stringify(data, null, 2) + "\n");
  bun(root, "install", "--frozen-lockfile", "--ignore-scripts");
  bun(root, "scripts/check-release-versions.ts", "--release");
  execFileSync(
    process.execPath,
    [
      "x",
      "--bun",
      `@anthropic-ai/claude-code@${JSON.parse(readFileSync(join(root, "toolchain/versions.json"), "utf8"))["claude-code"]}`,
      "plugin",
      "validate",
      join(root, plugin),
      "--strict",
    ],
    { cwd: root, stdio: "inherit" },
  );
  bun(join(root, standard), "run", "build");
  const { repository } = manifest(manifests.plugin);
  const pluginArchiveName = `${appCode}-${version}.tgz`;
  execFileSync("tar", [
    "--sort=name",
    "--mtime=" + mtime,
    "--owner=0",
    "--group=0",
    "--numeric-owner",
    "-czf",
    join(archives, pluginArchiveName),
    "-C",
    root,
    manifests.plugin,
    marketplaceRoot,
    plugin,
  ]);
  const pluginArchive = asset(pluginArchiveName);
  const pluginZipName = "rill-plugin.zip";
  execFileSync(
    "python3",
    [
      join(root, "scripts/package-plugin-zip.py"),
      join(root, plugin),
      join(archives, pluginZipName),
    ],
    { stdio: "inherit" },
  );
  const pluginZip = asset(pluginZipName);
  const standardArchive = pack("standard");
  const assets = [pluginArchive, pluginZip, standardArchive];
  mkdirSync(resolve(destination, ".."), { recursive: true });
  mkdirSync(destination);
  for (const { name } of assets) copyFileSync(join(archives, name), join(destination, name));
  writeFileSync(
    join(destination, "SHA256SUMS"),
    [...assets]
      .sort((left, right) => left.name.localeCompare(right.name))
      .map(({ name, sha256 }) => `${sha256}  ${name}\n`)
      .join(""),
  );
  const sums = readFileSync(join(destination, "SHA256SUMS"));
  const provenanceAssets = [
    ...assets,
    {
      name: "SHA256SUMS",
      size: sums.length,
      sha256: createHash("sha256").update(sums).digest("hex"),
    },
  ];
  writeFileSync(
    join(destination, "provenance.json"),
    JSON.stringify(
      {
        repository,
        commit,
        tree,
        version,
        bun: Bun.version,
        assets: provenanceAssets,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`Packaged ${commit} in ${destination}`);
} finally {
  process.umask(priorMask);
  rmSync(stage, { recursive: true, force: true });
}

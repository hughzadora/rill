import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { normalizeSingleReleaseArtifact } from "../src/release-staging";

function temporaryDirectory() {
  return mkdtempSync(join(tmpdir(), "rill-release-staging-"));
}

test("a single download-artifact v8 payload is normalized into the versioned directory", () => {
  const root = temporaryDirectory();
  try {
    writeFileSync(
      join(root, "provenance.json"),
      JSON.stringify({
        version: "0.1.32",
        plugin: { version: "0.1.32" },
        standard: { version: "0.1.32" },
      }),
    );
    writeFileSync(join(root, "SHA256SUMS"), "digest  rill-plugin.zip\n");
    writeFileSync(join(root, "rill-plugin.zip"), "plugin");
    writeFileSync(join(root, "rill-standard-0.1.32.tgz"), "standard");
    expect(normalizeSingleReleaseArtifact(root)).toBe(true);
    expect(readdirSync(root)).toEqual(["release-0.1.32"]);
    expect(readdirSync(join(root, "release-0.1.32")).sort()).toEqual([
      "SHA256SUMS",
      "provenance.json",
      "rill-plugin.zip",
      "rill-standard-0.1.32.tgz",
    ]);
    expect(readFileSync(join(root, "release-0.1.32", "rill-plugin.zip"), "utf8")).toBe("plugin");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("multiple download-artifact v8 payloads already use versioned directories", () => {
  const root = temporaryDirectory();
  try {
    const directory = join(root, "release-0.1.32");
    mkdirSync(directory);
    writeFileSync(join(directory, "provenance.json"), JSON.stringify({ version: "0.1.32" }));
    writeFileSync(join(directory, "SHA256SUMS"), "digest  rill-plugin.zip\n");
    expect(normalizeSingleReleaseArtifact(root)).toBe(false);
    expect(readdirSync(root)).toEqual(["release-0.1.32"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("ambiguous flat provenance is rejected before release publication", () => {
  const root = temporaryDirectory();
  try {
    writeFileSync(
      join(root, "provenance.json"),
      JSON.stringify({ versions: ["0.1.32", "0.1.33"] }),
    );
    writeFileSync(join(root, "SHA256SUMS"), "");
    expect(() => normalizeSingleReleaseArtifact(root)).toThrow("one valid Rill release version");
    expect(readdirSync(root).sort()).toEqual(["SHA256SUMS", "provenance.json"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("malformed or missing provenance versions fail closed without moving files", () => {
  for (const provenance of [{ version: "0.1.0" }, { version: "0.1.32;rm -rf" }, {}]) {
    const root = temporaryDirectory();
    try {
      writeFileSync(join(root, "provenance.json"), JSON.stringify(provenance));
      writeFileSync(join(root, "SHA256SUMS"), "");
      expect(() => normalizeSingleReleaseArtifact(root)).toThrow("one valid Rill release version");
      expect(readdirSync(root).sort()).toEqual(["SHA256SUMS", "provenance.json"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("flat staging rejects nested entries before moving any payload", () => {
  const root = temporaryDirectory();
  try {
    writeFileSync(join(root, "provenance.json"), JSON.stringify({ version: "0.1.32" }));
    writeFileSync(join(root, "SHA256SUMS"), "");
    mkdirSync(join(root, "unexpected"));
    expect(() => normalizeSingleReleaseArtifact(root)).toThrow("must contain files only");
    expect(readdirSync(root).sort()).toEqual(["SHA256SUMS", "provenance.json", "unexpected"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("normalization refuses to overwrite an existing version directory", () => {
  const root = temporaryDirectory();
  try {
    writeFileSync(join(root, "provenance.json"), JSON.stringify({ version: "0.1.32" }));
    writeFileSync(join(root, "SHA256SUMS"), "");
    mkdirSync(join(root, "release-0.1.32"));
    expect(() => normalizeSingleReleaseArtifact(root)).toThrow(
      "Refusing to overwrite staged artifact directory",
    );
    expect(readdirSync(root).sort()).toEqual(["SHA256SUMS", "provenance.json", "release-0.1.32"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

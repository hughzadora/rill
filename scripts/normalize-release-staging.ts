import { normalizeSingleReleaseArtifact } from "../src/release-staging";

const root = process.argv[2];
if (!root) throw new Error("Expected the downloaded artifact staging directory");
const normalized = normalizeSingleReleaseArtifact(root);
console.log(
  normalized
    ? "Normalized the single downloaded artifact into its versioned staging directory."
    : "Downloaded artifacts already use versioned staging directories.",
);

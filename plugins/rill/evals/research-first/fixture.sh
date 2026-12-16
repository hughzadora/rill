#!/usr/bin/env bash
set -euo pipefail
mkdir -p .github/workflows scripts
cat > justfile <<'EOF'
release-sequence main-tip:
    bun scripts/release-sequence.ts "{{main-tip}}"

release-package commit destination version:
    bun scripts/package-release.ts "{{commit}}" "{{destination}}" "{{version}}"
EOF
cat > scripts/release-sequence.ts <<'EOF'
export function sequence(mainTip: string) {
  return mainTip ? [{ commit: mainTip }] : [];
}
if (import.meta.main) console.log(JSON.stringify(sequence(process.argv[2])));
EOF
cat > scripts/package-release.ts <<'EOF'
const [commit, destination, version] = process.argv.slice(2);
if (!/^[0-9a-f]{40}$/.test(commit ?? "") || !destination || !/^0\.1\.[1-9]\d*$/.test(version ?? "")) {
  throw new Error("Usage: just release-package <full-source-commit> <new-directory> <0.1.N>");
}
EOF
cat > .github/workflows/release.yml <<'EOF'
name: release
on:
  workflow_run:
    workflows: ["ci"]
    types: [completed]
    branches: [main]

jobs:
  stage:
    if: >-
      contains(fromJSON('["push","workflow_dispatch"]'), github.event.workflow_run.event) &&
      github.event.workflow_run.head_branch == 'main' &&
      github.event.workflow_run.conclusion == 'success' &&
      github.event.workflow_run.head_repository.full_name == github.repository
    outputs:
      candidates: ${{ steps.plan.outputs.candidates }}
    steps:
      - id: plan
        run: |
          candidates=$(bun scripts/release-stage.ts "$(git rev-parse origin/main)")
          echo "candidates=$candidates" >> "$GITHUB_OUTPUT"
  build:
    needs: stage
    if: needs.stage.outputs.candidates != '[]'
    steps:
      - run: bun scripts/package-release.ts "$(git rev-parse HEAD)" "$RUNNER_TEMP/package" "$VERSION"
  publish:
    needs: build
    if: needs.build.result == 'success'
    permissions:
      contents: write
    steps:
      - run: bun scripts/release-publish.ts "$(git rev-parse origin/main)" "$RUNNER_TEMP/staged"
EOF
cat > scripts/release-stage.ts <<'EOF'
console.log(JSON.stringify([{ commit: "fixture-main-tip" }]));
EOF
cat > scripts/release-publish.ts <<'EOF'
export const usage = "release-publish <main-tip> <staged-assets-directory>";
EOF
printf '%s\n' '{"name":"rill","version":"0.0.37"}' >plugin.json

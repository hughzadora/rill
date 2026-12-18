# JavaScript Action runtimes and upstream action management

## Two different Node versions

`actions/setup-node` installs Node for commands executed by later `run:` steps.
It does not select the embedded Node runtime used by JavaScript Actions. That
runtime is selected by the action's own `action.yml` field `runs.using`
(`node24`, currently supported by hosted runners). Read the pinned action's
metadata to know which runtime is actually used.

As of 2026-12-18, GitHub's official runner supports Node 24. Node 26 support is
being proposed in `actions/runner` issue #4871 and open PR #4948; the PR is not
merged. Therefore `runs.using: node26` is not currently a valid portable
workflow/action runtime. Do not set it speculatively or use a force environment
variable. `setup-node` installing Node 26 does not change this fact. Upgrade
Action runtimes only after an official runner release documents support and
GitHub-hosted runner rollout is confirmed.

## Current Rill artifact action pair

- `actions/upload-artifact` v7.0.2: commit
  `cf430e030ddbb5b0abf93d22962f4752f3646cd9`; pinned metadata declares
  `runs.using: node24`.
- `actions/download-artifact` v8.0.2: commit
  `9000827ccba6bdab643e8b6fd33ac0654aef8333`; pinned metadata declares
  `runs.using: node24`.

These are the verified supported upstream versions used by Rill v0.1.32. Keep
the matching artifact generation pair. Preserve the default archive behavior
unless a tested producer/consumer contract intentionally uses direct non-zipped
artifacts. Do not assume local `act` fully supports every latest artifact API
feature.

## Upgrade process

1. Identify all action references across every workflow, reusable workflow,
   composite action and local action.
2. Read upstream release notes and compare the exact candidate tag to the full
   immutable commit SHA.
3. Fetch `action.yml` at that SHA and inspect `runs.using`, inputs, outputs,
   Node runtime, permissions and pre/post hooks.
4. Read relevant upstream source changes and breaking-change notes. Check runner
   minimum version, OS/architecture requirements and container dependencies.
5. Update paired actions together where their protocol/version must match.
6. Run actionlint, static workflow checks, local tests and relevant packaging
   tests.
7. Verify hosted run behavior on the exact PR head and retain
   provenance/checksum evidence.

Never trust the human version comment without verifying the SHA and metadata.
Never assume an action uses the same runtime as the project's `setup-node` step.

## Selecting actions

Prefer official first-party actions for checkout, setup, cache, artifacts,
attestations and code scanning when they meet the contract. Verify current
official majors and immutable SHAs from upstream. Avoid action sprawl: use
native shell/toolchain commands when a mature native command is simpler and more
transparent. Keep action count and update burden proportionate to value.

## Rill action pin/runtime registry

`toolchain/actions.json` records every external Action referenced by Rill
workflows: exact immutable commit SHA, human-readable release version, verified
`runs.using` runtime and the upstream metadata URL at that commit.
`scripts/check-actions.ts` enforces complete coverage, SHA/version-comment
parity, allowed runtime declarations and metadata-source identity. Run `just
action-pins` after every workflow/action edit; the full repository gate also
runs it. When upgrading an Action, verify its metadata from the exact candidate
commit before updating the registry. Do not update the registry merely to
silence a failing check.

### Artifact download directory semantics

With Rill's pinned `actions/download-artifact` v8.0.2, a `pattern:` download
matching one artifact extracts its contents directly into the requested path;
matching multiple artifacts produces per-artifact subdirectories. The protected
Release workflow runs `scripts/normalize-release-staging.ts` after download to
normalize the single-artifact case into the same `release-<version>/` layout
consumed by the publisher. Offline tests cover both layouts and reject malformed
provenance, unexpected nested entries and overwrite attempts. Re-verify this
behavior whenever the pinned action version or download configuration changes.

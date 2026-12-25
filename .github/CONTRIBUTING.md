# Contributing to Rill

The [bundled engineering handbook](../plugins/rill/skills/rill/references/engineering.md) is the authoritative policy for contributors and installed Skills. Start with the [main Skill](../plugins/rill/skills/rill/SKILL.md). This page describes the repository setup and migration checks.

## Verify this candidate

From the repository root on Linux x64, run `mise install`, `bun install --frozen-lockfile` and `mise run verify`. The [mise task](../mise.toml) invokes the [Turbo graph](../turbo.json). The [root scripts](../package.json) check the repository and the [TypeScript workspace](../examples/typescript/package.json) owns its tests and type check. Inspect the graph with `bun run turbo run verify --dry=json`. Compare a forced local run with a second run on unchanged inputs. Only deterministic code checks may reuse local results. Both Gitleaks scans, EditorConfig, actionlint, zizmor, links and dependency audit run every time.

Keep the [verify job](workflows/ci.yml), PR commit checks and [CodeQL analysis](workflows/codeql.yml) intact. Check both native manifests against the [catalog](../.claude-plugin/marketplace.json), including version, shared Skill paths, icon and licenses. Use `claude plugin validate --help` to confirm supported local validation targets. Inspect the installed Codex CLI for local package support before claiming validation. Record unavailable checks explicitly.

## Adopt the native reference

1. In the consumer's task branch, identify its supported stack and required protections. For TypeScript, adapt EditorConfig, Oxc, Knip, dependency-cruiser, commitlint and Lefthook to the actual source paths and dependency boundaries.
2. Merge applicable scripts and dependencies into existing manifests. Keep project-owned pins and generate native locks. Use Turbo where a workspace graph helps. The example quantity domain belongs to this repository.
3. Connect native hooks and CI. Prove frozen installation, verification, valid and invalid commit handling, a failing dependency rule and recovery before retiring any prior protection. Use the installed handbook for policy without a maintainer checkout.

## Marketplace migration and recovery

The [v0.1.45 guide](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md) and [release checksums](https://github.com/hughzadora/rill/releases/tag/v0.1.45) describe the immutable baseline. Verify downloaded assets before use. Existing subscriptions may follow `main` even with the tag intact. Preserve current installations and data. Consumers migrate explicitly.

Before a breaking landing, verify the exact candidate in isolation, including catalog resolution, plugin version, all eight Skills and an invocation that opens the bundled handbook. Demonstrate Claude tag-ref fallback and separately verify Codex Workspace recovery or obtain an explicit Owner decision on the unresolved fallback. A local package check cannot establish Workspace availability. Keep live import, sync, update, deployment and publication outside candidate verification.

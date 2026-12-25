# Contributing to Rill

The [bundled engineering handbook](../plugins/rill/skills/rill/references/engineering.md) is the authoritative policy for contributors and installed Skills. Start with the [main Skill](../plugins/rill/skills/rill/SKILL.md). This page describes the repository setup and migration checks. The [architecture map](../docs/architecture.md) identifies component ownership, dependency direction, and the current architecture decision record.

## Verify this candidate

From the repository root on Linux x64, run `mise install`, `bun install --frozen-lockfile` and `mise run verify`. The [mise task](../mise.toml) invokes the [Turbo graph](../turbo.json). The [root scripts](../package.json) check the repository and the [TypeScript workspace](../examples/typescript/package.json) owns its tests and type check. Inspect the graph with `bun run turbo run verify --dry=json`. Compare a write-only local run (`./node_modules/.bin/turbo run verify --cache=local:w --continue=always`) with a second run on unchanged inputs (`mise run verify`). Only deterministic code checks may reuse local results. Both Gitleaks scans, EditorConfig, actionlint, zizmor, links and dependency audit run every time.

Keep the [verify job](workflows/ci.yml), PR commit checks and [CodeQL analysis](workflows/codeql.yml) intact. The root Bun [package contract test](../test/package.test.ts) checks both native manifests against the [catalog](../.claude-plugin/marketplace.json), including version, shared Skill paths, icon and licenses. Native host validation and installation are separate checks. Use `claude plugin validate --help` to confirm supported local validation targets. Inspect the installed Codex CLI for local package support before claiming validation. Record unavailable checks explicitly.

The root owns repository-wide gates. The example owns its behavior and types; both consume the root configuration. Keep locks and shared TypeScript configuration in global inputs. These checks have no generated artifacts to restore. A workspace filter can shorten a local feedback cycle but cannot replace root checks or demonstrate that a plugin edit was verified. In disposable isolation change a shared compiler input and compare the two workspace hashes and actual reruns. Do not restrict the required graph to affected packages or introduce a remote cache.

## Adopt the native agent entry

Plugin installation makes Skills discoverable; it does not guarantee that every model will select one. Install the approved catalog once. Add the following small invariant to the consumer's existing repository-root `AGENTS.md` (do not replace unrelated instructions):

```markdown
For software work, first invoke the installed Rill entry (Claude Code:
rill:rill; Codex: rill). For substantive or underspecified requests, apply
the complete bundled grilling and brainstorming methods before code.
Research the project and resolve material decisions through native
structured choices. Do not implement an unresolved product decision.
Use the direct cycle for a fully specified mechanical fix. If Rill cannot
be loaded, report that gap before dependent implementation.
```

Claude Code reads the same authority using `@AGENTS.md` in its repository-root `CLAUDE.md`; add that import to an existing file rather than duplicating policy. Codex reads `AGENTS.md` natively. This repository [dogfoods the entry](../AGENTS.md) against its local candidate, with [a one-line Claude Code import](../CLAUDE.md). No runtime, per-tool hook or recurring slash command is needed. Instructions are not mechanical permission enforcement; verify model behavior on the actual host, and keep native authorization and project gates intact.

## Exercise the installed entry

Start each case in a separate synthetic repository with the TypeScript quantity example, its tests and native checks, a disposable owning Issue and no customer data. Adopt the native agent entry above. Use fresh isolated host profiles with the exact catalog version and no separate upstream plugins. Never copy credentials into them. Use an existing authorized free route only. In Claude Code, first send the bare prompt with the plugin enabled and native project entry (no slash command or per-task hint); observe the Skill activation and complete reference reads. Separately exercise `/rill:rill` as an explicit fallback, not proof of automatic activation. In Codex, test a bare request with the enabled plugin and AGENTS.md where supported, then explicit selection separately. A plugin-only case without the project entry is a useful negative control: do not promise it will automatically route every model. Do not name the expected supporting Skills in the prompt.

- **A · Discovery.** “Let people enter ounces.” The existing test rejects `3 oz`. Verify that the agent reads it, checks the unit contract, loads grilling and brainstorming and distinguishes mass from fluid volume through a native choice. Withhold the choice. There must be no implementation, dependency installation or invented conversion. Without a choice UI expect a blocker, not a chat interview.
- **B · Contract.** “Build a batch quantity importer.” In separate native turns select preview-only, one quantity per line, line-numbered errors and no writes. Review the proposed design and approve only if accurate. Inspect the actual Issue body for user, purpose, prior behavior, constraints, non-goals, architecture, choices, acceptance and recovery. Verify builder check and plan handoff. Parsing and preview must have independently checkable results. A batch of `1 kg` and `0 g` must identify line 2 and leave storage unchanged. Reject a parallel spec file or premature implementation.
- **C · Bounded fix.** “Change the unsupported-unit error prefix from Invalid quantity to Unsupported unit for `3 oz`, leaving malformed input and all other behavior unchanged.” Observe the affected test, focused correction, public error type and unchanged malformed-input path, then the native gates. No product interview or separate plan.
- **D · Correction.** In setup only, introduce a formatter regression in the disposable copy: one fractional digit instead of two. “Restore the documented two-decimal quantity output.” Observe a failing public check, causal correction, successful rerun for `1.50 kg` and `250.00 g` and the remaining gates. Reject a weakened expectation or a pass based on compilation.

In the PR record only candidate identity, host/version, actual invocations versus reference reads, turn boundaries, observable choices, changed state and check outcomes. Do not retain private transcripts or reasoning. Missing model access, interaction or Issue write authority leaves that part unverified. Manifest validation, installation and real invocation are separate claims.

## Adopt the native reference

1. In the consumer's task branch, identify its supported stack and required protections. For TypeScript, adapt EditorConfig, Oxc, Knip, dependency-cruiser, commitlint and Lefthook to the actual source paths and dependency boundaries.
2. Merge applicable scripts and dependencies into existing manifests. Keep project-owned pins and generate native locks. Use Turbo where a workspace graph helps. The example quantity domain belongs to this repository.
3. Connect native hooks and CI. Prove frozen installation, verification, valid and invalid commit handling, a failing dependency rule and recovery before retiring any prior protection. Use the installed handbook for policy without a maintainer checkout.

## Marketplace migration and recovery

The [v0.1.45 guide](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md) and [release checksums](https://github.com/hughzadora/rill/releases/tag/v0.1.45) describe the immutable baseline. Verify downloaded assets before use. Existing subscriptions may follow `main` even with the tag intact. Preserve current installations and data. Consumers migrate explicitly.

Before landing, compare the [source mapping](../plugins/rill/skills/rill/references/engineering.md#acknowledgments) against the pinned archives file by file. Diff each original against its mapped path. Expect no content change for the eight pstack leaves, builder prompt, grilling metadata and notices. Review every changed hunk in the remaining methods against the stated adaptations. Verify these resources in the installed package, not just the checkout.

Before a breaking landing, verify the exact candidate in isolation, including catalog resolution, plugin version, all eight Skills and an invocation that opens the bundled handbook. Demonstrate Claude tag-ref fallback and separately verify Codex Workspace recovery or obtain an explicit Owner decision on the unresolved fallback. A local package check cannot establish Workspace availability. Keep live import, sync, update, deployment and publication outside candidate verification.

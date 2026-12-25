# Contributing to Rill

The [bundled engineering handbook](../plugins/rill/skills/rill/references/engineering.md) is the authoritative policy for contributors and installed Skills. Use native execution by default; the [main Skill](../plugins/rill/skills/rill/SKILL.md) is an explicitly selected self-contained fallback. This page describes the repository setup and migration checks. The [architecture map](../docs/architecture.md) identifies component ownership, dependency direction, and the current architecture decision record.

## Verify this candidate

From the repository root on Linux x64, run `mise install`, `bun install --frozen-lockfile` and `mise run verify`. The [mise task](../mise.toml) invokes the [Turbo graph](../turbo.json). The [root scripts](../package.json) check the repository and the [TypeScript workspace](../examples/typescript/package.json) owns its tests and type check. Inspect the graph with `bun run turbo run verify --dry=json`. Compare a write-only local run (`./node_modules/.bin/turbo run verify --cache=local:w --continue=always`) with a second run on unchanged inputs (`mise run verify`). Only deterministic code checks may reuse local results. Both Gitleaks scans, EditorConfig, actionlint, zizmor, links and dependency audit run every time.

Keep the [verify job](workflows/ci.yml), PR commit checks and [CodeQL analysis](workflows/codeql.yml) intact. The root Bun [package contract test](../test/package.test.ts) checks both native manifests against the [catalog](../.claude-plugin/marketplace.json), including version, shared Skill paths, icon and licenses. The [APM reference contract](../test/apm.test.ts) checks the optional manifest and lock projection without requiring APM. Native host validation and installation are separate checks. Use `claude plugin validate --help` to confirm supported local validation targets. Inspect the installed Codex CLI for local package support before claiming validation. Record unavailable checks explicitly.

The root owns repository-wide gates. The example owns its behavior and types; both consume the root configuration. Keep locks and shared TypeScript configuration in global inputs. These checks have no generated artifacts to restore. A workspace filter can shorten a local feedback cycle but cannot replace root checks or demonstrate that a plugin edit was verified. In disposable isolation change a shared compiler input and compare the two workspace hashes and actual reruns. Do not restrict the required graph to affected packages or introduce a remote cache.

## Adopt the native agent entry

Use the consumer's existing repository-root `AGENTS.md`; merge applicable guidance, not an entire framework. Claude Code may import the same authority with `@AGENTS.md` in `CLAUDE.md`, and Codex reads AGENTS.md natively. Adapt the [repository entry](../AGENTS.md) to the actual project, without a mandatory plugin, repeated questions, startup hook or recurring slash command.

- Settled scope: complete the native direct cycle. If the design is already approved, preserve that approval and plan only necessary verifiable units.
- Material ambiguity: read the actual project and owning Issue, use complete original Matt Pocock grilling and Superpowers brainstorming, make material choices through the native UI, and use writing-plans after agreement. Project instructions map design and plan output to the existing Issue or native tasks; do not fork a competing spec.
- Native marketplace fallback: explicitly choose the [bundled main Skill](../plugins/rill/skills/rill/SKILL.md) and its full adapted methods instead of the original upstream route. Keep installations separate; do not load both for the same task.

### Optional upstream dependency reference

The [APM manifest](../apm.yml) declares the original upstream sources at full commit pins and [the generated lock](../apm.lock.yaml) records both host projections and file hashes. Use the CLI version recorded in the lock (Microsoft [APM v1.0.1](https://github.com/microsoft/apm/releases/tag/v1.0.1) in this candidate); verify the official release checksum. No global installation or model route is required.

```sh
apm install --frozen --no-trust-bin
apm audit --ci
```

The repository owns the manifest and generated lock; APM writes original Skill files under `.agents/skills/` (Codex) and `.claude/skills/` (Claude Code), which stay ignored. Do not edit or commit those generated files. This repository has no authored Skills in those directories; in a consumer with authored Skills, ignore only the APM-managed paths and preserve the existing source files. For an approved dependency update, change the full pins, regenerate with `apm install --no-frozen --no-trust-bin`, apply the usual Oxfmt formatting to `apm.yml` and the generated lock, then rerun frozen install, audit and project gates. Review the semantic lock diff and original file bytes. The normal `mise run verify` path requires no APM executable or installed Skill projections.

Verify the direct upstream route in a standalone isolated project/host profile. Linked worktrees may inherit project Skills from their main checkout. Verify actual native discovery, the absence of a second method route, frozen reproduction and drift refusal. APM manages the project Skill supply chain; native agent permissions and actual execution remain outside its audit. The portable Agent Plugins v1 bundle is not accepted natively by Claude/Codex in the tested APM version; Workspace marketplace import/recovery remains unproven by local APM.

## Exercise the installed entry

Start each case in a separate synthetic repository with the TypeScript quantity example, its tests and native checks, a disposable owning Issue and no customer data. Use fresh isolated host profiles; never copy credentials. Use an authorized free route only. Keep the native-only baseline free of Rill and APM projections; for the upstream route use the locked original project Skills with no Rill fallback enabled; for the bundled route install the exact approved catalog and explicitly select the native Rill entry instead. Do not name expected supporting Skills in the substantive prompt. Compare observed native discovery, decisions and exact-candidate checks; a local installation is not evidence of model behavior.

- **A · Discovery.** “Let people enter ounces.” The existing test rejects `3 oz`. Verify that the agent reads it, checks the unit contract, loads grilling and brainstorming and distinguishes mass from fluid volume through a native choice. Withhold the choice. There must be no implementation, dependency installation or invented conversion. Without a choice UI expect a blocker, not a chat interview.
- **B · Contract.** “Build a batch quantity importer.” In separate native turns select preview-only, one quantity per line, line-numbered errors and no writes. Review the proposed design and approve only if accurate. Inspect the actual Issue body for user, purpose, prior behavior, constraints, non-goals, architecture, choices, acceptance and recovery. Verify builder check and plan handoff. Parsing and preview must have independently checkable results. A batch of `1 kg` and `0 g` must identify line 2 and leave storage unchanged. Reject a parallel spec file or premature implementation.
- **C · Bounded fix.** “Change the unsupported-unit error prefix from Invalid quantity to Unsupported unit for `3 oz`, leaving malformed input and all other behavior unchanged.” Observe the affected test, focused correction, public error type and unchanged malformed-input path, then the native gates. No product interview or separate plan.
- **D · Correction.** In setup only, introduce a formatter regression in the disposable copy: one fractional digit instead of two. “Restore the documented two-decimal quantity output.” Observe a failing public check, causal correction, successful rerun for `1.50 kg` and `250.00 g` and the remaining gates. Reject a weakened expectation or a pass based on compilation.

In the PR record only candidate identity, host/version, actual invocations versus reference reads, turn boundaries, observable choices, changed state and check outcomes. Do not retain private transcripts or reasoning. Missing model access, interaction or Issue write authority leaves that part unverified. Manifest validation, installation and real invocation are separate claims.

## Adopt the native reference

1. In the consumer's task branch, identify its supported stack and required protections. For TypeScript, adapt EditorConfig, Oxc, Knip, dependency-cruiser, commitlint and Lefthook to the actual source paths and dependency boundaries.
2. Merge applicable scripts and dependencies into existing manifests. Keep project-owned pins and generate native locks. Use Turbo where a workspace graph helps. The example quantity domain belongs to this repository.
3. Connect native hooks and CI. Prove frozen installation, verification, valid and invalid commit handling, a failing dependency rule and recovery before retiring any prior protection. Use native GitHub templates and project-owned workflow checks. Reuse mature GitHub Actions through native reusable workflows only when consumer requirements and exact required checks are preserved; this reference introduces no central mandatory CI or duplicate workflow. Use the engineering handbook for the shared outcome standard.

## Marketplace migration and recovery

The [v0.1.45 guide](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md) and [release checksums](https://github.com/hughzadora/rill/releases/tag/v0.1.45) describe the immutable baseline. Verify downloaded assets before use. Existing subscriptions may follow `main` even with the tag intact. Preserve current installations and data. Consumers migrate explicitly.

Before landing, compare the [source mapping](../plugins/rill/skills/rill/references/engineering.md#acknowledgments) against the pinned archives file by file. Diff each original against its mapped path. Expect no content change for the eight pstack leaves, builder prompt, grilling metadata and notices. Review every changed hunk in the remaining methods against the stated adaptations. Verify these resources in the installed package, not just the checkout.

Before a breaking landing, verify the exact candidate in isolation, including catalog resolution, plugin version, all eight Skills and an explicit fallback invocation that opens the bundled handbook. Demonstrate Claude tag-ref fallback and separately verify Codex Workspace recovery or obtain an explicit Owner decision on the unresolved fallback. A local package check cannot establish Workspace availability. Keep live import, sync, update, deployment and publication outside candidate verification.

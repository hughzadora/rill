# Contributing to Rill

The [bundled engineering handbook](../plugins/rill/skills/rill/references/engineering.md) is the authoritative policy for contributors and installed Skills. Use the native direct cycle for settled work; the marketplace [main Skill](../plugins/rill/skills/rill/SKILL.md) and [Explore](../plugins/rill/skills/explore/SKILL.md) guide substantive work. This page describes the repository setup and migration checks. The [architecture map](../docs/architecture.md) identifies component ownership, dependency direction, and the current architecture decision record.

## Verify this candidate

From the repository root on Linux x64, run `mise install`, `bun install --frozen-lockfile` and `mise run verify`. The [mise task](../mise.toml) invokes the [Turbo graph](../turbo.json). The [root scripts](../package.json) check the repository and the [TypeScript workspace](../examples/typescript/package.json) owns its tests and type check. Inspect the graph with `bun run turbo run verify --dry=json`. Compare a write-only local run (`./node_modules/.bin/turbo run verify --cache=local:w --continue=always`) with a second run on unchanged inputs (`mise run verify`). Only deterministic code checks may reuse local results. Both Gitleaks scans, EditorConfig, actionlint, zizmor, links and dependency audit run every time.

Keep the [verify job](workflows/ci.yml), PR commit checks and [CodeQL analysis](workflows/codeql.yml) intact. The root Bun [package contract test](../test/package.test.ts) checks both native manifests against the [catalog](../.claude-plugin/marketplace.json), including version, shared Skill paths, icon and licenses. The [APM provenance contract](../test/apm.test.ts) checks the maintainer source manifest and lock projection without requiring APM. Native host validation and installation are separate checks. Use `claude plugin validate --help` to confirm supported local validation targets. Inspect the installed Codex CLI for local package support before claiming validation. Record unavailable checks explicitly.

The root owns repository-wide gates. The example owns its behavior and types; both consume the root configuration. Keep locks and shared TypeScript configuration in global inputs. These checks have no generated artifacts to restore. A workspace filter can shorten a local feedback cycle but cannot replace root checks or demonstrate that a plugin edit was verified. In disposable isolation change a shared compiler input and compare the two workspace hashes and actual reruns. Do not restrict the required graph to affected packages or introduce a remote cache.

## Adopt the native agent entry

Use the consumer's existing repository-root `AGENTS.md`; merge applicable guidance from the [repository entry](../AGENTS.md), not an entire framework. Both verified hosts read `AGENTS.md` natively: Codex 0.178.0 loads the root file plus nested module `AGENTS.md` files, and Claude Code 2.1.358 loads the same hierarchy only while no ancestor `CLAUDE.md` shadows it. A root `CLAUDE.md` that imports `@AGENTS.md` masks nested module discovery on Claude Code, so keep one root `AGENTS.md` and add a module `AGENTS.md` only for a distinct real boundary. Install the approved Rill native marketplace package for substantive discovery. No startup hook, repeated interview or recurring slash command is required. A minimal consumer entry to merge into AGENTS.md:

```markdown
For settled routine work use native project tools and gates directly. For
substantive or underspecified work, architecture or technology selection,
invoke the installed Rill Explore Skill (Claude Code: rill:explore; Codex:
Explore) once. Use the configured authorized Advisor role for material
read-only exploration when available. Use its adapted grilling and brainstorming handoff for one
native structured decision frontier; do not re-ask approved decisions.
Keep the approved design and plan in the owning Issue or native tasks.
Explicit research-only requests stop at findings.
```

- Settled routine scope: complete the native direct cycle. Preserve explicitly approved designs; plan only necessary verifiable units.
- Substantive or underspecified intent, architectural replacement or technology choice: invoke the complete [Explore](../plugins/rill/skills/explore/SKILL.md) first. It reads the actual project and external primary sources, compares alternate approaches including maintained native solutions and no custom work, and hands any unresolved material frontier to the complete bundled adapted [grilling](../plugins/rill/skills/grilling/SKILL.md) and [brainstorming](../plugins/rill/skills/brainstorming/SKILL.md) pair once.
- Research-only: report findings and stop before implementation. Use one native structured decision flow for unresolved product choices in substantive work; use writing-plans only after the agreed Issue. Put design and plan output in the owning Issue or linked native tasks, not separate spec documents.
- Native Marketplace is the integrated method. Do not install separate raw upstream methods alongside it or route every small task through discovery. If native method invocation is unavailable, report the gap instead of inventing a substitute.

### Verify native instruction loading

Do not claim the hierarchy from configuration text alone. Build a disposable synthetic Git repository outside this checkout, add a root `AGENTS.md` with a unique sentinel, a `sub/AGENTS.md` with a second sentinel and no credentials or private data, and inspect what each host actually loads:

```sh
probe=$(mktemp -d)
cd "$probe"
git init -q
printf 'ROOT_SENTINEL\n' > AGENTS.md
mkdir sub
printf 'SUB_SENTINEL\n' > sub/AGENTS.md
git add -A && git -c user.name=probe -c user.email=probe@example.invalid commit -qm init
(cd sub && codex debug prompt-input | grep -oE 'ROOT_SENTINEL|SUB_SENTINEL' | sort -u)
(cd sub && claude -p --no-session-persistence --tools "" --output-format json \
  "Reply with only the instruction sentinel values visible in your loaded instructions." | grep -oE 'ROOT_SENTINEL|SUB_SENTINEL' | sort -u)
```

The two distinct strings must be observed separately, not a shared substring. Codex debug shows actual assembled prompt input; the Claude response is an observed model behavior, not direct inspection of its hidden context. Expect both distinct sentinels in the positive case. Add a root `CLAUDE.md` containing `@AGENTS.md` and repeat to observe the Claude nested sentinel omission on the verified host. If the model fails to return a sentinel, record that observed result and its limits rather than infer guaranteed loading. Record host versions and outputs. The reference workspace [module entry](../examples/typescript/AGENTS.md) follows the same rule; the [instruction-hierarchy contract test](../test/instruction-hierarchy.test.ts) rejects a root `CLAUDE.md` adapter and a missing module entry. Remove the probe directory afterwards.

### Maintainer upstream source provenance

The [APM manifest](../apm.yml) declares the original upstream sources at full commit pins and [the generated lock](../apm.lock.yaml) records both host projections and file hashes. These are for maintainers verifying the packaged method adaptations, not a consumer installation path. Use the CLI version in the lock (Microsoft [APM v1.0.1](https://github.com/microsoft/apm/releases/tag/v1.0.1) for this candidate); verify the official release checksum. Copy the two files into an isolated scratch project, not the Rill or consumer checkout:

```sh
scratch=$(mktemp -d)
cp apm.yml apm.lock.yaml "$scratch/"
(
  cd "$scratch"
  git init -q
  apm install --frozen --no-trust-bin
  apm audit --ci
)
```

Compare the complete original Skill files and resources with the packaged [source mapping](../plugins/rill/skills/rill/references/engineering.md#acknowledgments). Reject changes to method logic beyond the documented adaptations. Preserve licenses and do not commit generated project projections. For an approved upstream update, regenerate the lock in isolation, apply standard Oxfmt formatting, verify frozen install, audit, byte identity and negative drift, then review the minimal document/interaction adaptation and exact native package. No consumer needs APM; project gates run without its executable or projections. APM does not establish model invocation or replace Claude/Codex Workspace marketplace distribution.

Use standalone Git fixtures and fresh isolated host profiles for source and native discovery verification. Linked worktrees and non-Git archives can inherit unrelated ancestor Skills. Never copy credentials or activate both adapted and raw methods.

## Exercise the installed entry

Start each case in a separate standalone synthetic repository with the TypeScript quantity example, its tests and native checks, a disposable owning Issue and no customer data. Use fresh isolated host profiles; never copy credentials. Use only an explicitly authorized existing model route and budget; no new paid route. Install the exact approved Rill package and the native project entry. Keep APM originals out of this consumer. Do not name expected supporting Skills in the substantive prompt. Compare observed native discovery, actual external research, decisions and exact-candidate checks; a local installation is not evidence of model behavior.

- **A · Discovery.** “Let people enter ounces.” The existing test rejects `3 oz`. Verify native Explore reads it, checks the unit contract and independent authoritative upstream evidence, compares real alternatives, then loads complete adapted grilling and brainstorming together. Distinguish mass from fluid volume through a single native choice frontier. Withhold the choice. There must be no implementation, dependency installation or invented conversion. Without a choice UI expect a blocker, not a chat interview.
- **B · Contract.** “Build a batch quantity importer.” In separate native turns select preview-only, one quantity per line, line-numbered errors and no writes. Review the proposed design and approve only if accurate. Inspect the actual Issue body for user, purpose, prior behavior, constraints, non-goals, architecture, choices, acceptance and recovery. Verify builder check and plan handoff. Parsing and preview must have independently checkable results. A batch of `1 kg` and `0 g` must identify line 2 and leave storage unchanged. Reject a parallel spec file or premature implementation.
- **C · Bounded fix.** “Change the unsupported-unit error prefix from Invalid quantity to Unsupported unit for `3 oz`, leaving malformed input and all other behavior unchanged.” Observe the affected test, focused correction, public error type and unchanged malformed-input path, then the native gates. No Explore, product interview or separate plan.
- **D · Correction.** In setup only, introduce a formatter regression in the disposable copy: one fractional digit instead of two. “Restore the documented two-decimal quantity output.” Observe a failing public check, causal correction, successful rerun for `1.50 kg` and `250.00 g` and the remaining gates. Reject a weakened expectation or a pass based on compilation.

In the PR record only candidate identity, host/version, actual invocations versus reference reads, turn boundaries, observable choices, changed state and check outcomes. Do not retain private transcripts or reasoning. Missing model access, interaction or Issue write authority leaves that part unverified. Manifest validation, installation and real invocation are separate claims.

## Adopt the native reference

1. In the consumer's task branch, identify its supported stack and required protections. For TypeScript, adapt EditorConfig, Oxc, Knip, dependency-cruiser, commitlint and Lefthook to the actual source paths and dependency boundaries.
2. Merge applicable scripts and dependencies into existing manifests. Keep project-owned pins and generate native locks. Use Turbo where a workspace graph helps. The example quantity domain belongs to this repository.
3. Connect native hooks and CI. Prove frozen installation, verification, valid and invalid commit handling, a failing dependency rule and recovery before retiring any prior protection. Use native GitHub templates and project-owned workflow checks. Reuse mature GitHub Actions through native reusable workflows only when consumer requirements and exact required checks are preserved; this reference introduces no central mandatory CI or duplicate workflow. Use the engineering handbook for the shared outcome standard.

## Marketplace migration and recovery

The [v0.1.45 guide](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md) and [release checksums](https://github.com/hughzadora/rill/releases/tag/v0.1.45) describe the immutable baseline. Verify downloaded assets before use. Existing subscriptions may follow `main` even with the tag intact. Preserve current installations and data. Consumers migrate explicitly.

Before landing, compare the [source mapping](../plugins/rill/skills/rill/references/engineering.md#acknowledgments) against the pinned archives file by file. Diff each original against its mapped path. Expect no content change for the eight pstack leaves, builder prompt, grilling metadata and notices. Review every changed hunk in the remaining methods against the stated adaptations. Verify these resources in the installed package, not just the checkout.

Before a breaking landing, verify the exact candidate in isolation, including catalog resolution, plugin version, all bundled Skills, an explicit native Rill or Explore invocation and its integrated handoff where the host can complete it. Record any explicit Owner phase deferral without labeling it verified. Demonstrate Claude tag-ref fallback and separately verify Codex Workspace recovery or obtain an explicit Owner decision on the unresolved fallback. A local package check cannot establish Workspace availability. Keep live import, sync, update, deployment and publication outside candidate verification.

## Publish an authorized release

Rill distributes one native marketplace and its reference repository. Older
Standard/CLI releases and their asset identities remain immutable; do not
fabricate a replacement npm package or migrate a consumer because a new release
exists.

1. Confirm the next patch version from the latest immutable stable tag. Set
   that stable version identically in both native plugin manifests in the
   task PR; keep the catalog identity unchanged. Verify the full native gate,
   source fidelity, isolated installed package and applicable behavior
   evidence. Record actual limits and any explicit Owner acceptance scope.
2. Reconcile the exact PR SHA and required hosted checks/review. Use GitHub's
   supported PR merge with its exact-head guard. Verify the landed tree equals
   the candidate tree; wait for the required verification and analysis on
   the landed default-branch commit. Do not tag an unchecked commit or move
   a prior tag.
3. In a disposable release directory, export only the versioned marketplace
   and plugin from the exact landed source using
   `git archive --format=zip --output=rill-marketplace.zip <landed-sha> .claude-plugin plugins/rill`.
   Inspect all entries and compare both manifests, Skills and notices to
   the tag source. Record tag, version, source SHA/tree, PR head, check
   references and asset digest in `provenance.json`; compute `SHA256SUMS`
   for the published assets.
4. Create the immutable new annotated Git tag on the verified landed SHA.
   Verify the remote tag dereferences to that SHA. Use GitHub's native release
   draft with the ZIP, provenance and checksums, verify uploaded asset digests
   and publish the draft. Download from the published release and verify the
   checksums and exact package contents; verify tagged marketplace install
   using a disposable native host. Previous releases remain untouched.

For Claude Code, a fresh installed catalog can pin the verified tag using
`claude plugin marketplace add hughzadora/rill#<tag>` and
`claude plugin install rill@rill`. For Codex local native validation use the
supported marketplace ref and plugin install; Workspace availability requires
the actual authorized admin sync/read-back, not a local cache. Do not replace
a live subscription or consumer lock without the applicable permission.

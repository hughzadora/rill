# Agent Development Handbook

This handbook turns the durable rules in [AGENTS.md](../AGENTS.md) into a
working development flow. GitHub owns scope, decisions, acceptance, and
evidence; the handbook explains how to read the repository and how the work is
carried out. Operation steps live in
[CONTRIBUTING](../.github/CONTRIBUTING.md).

## Repository map

| Area                     | Responsibility                                                        |
| ------------------------ | --------------------------------------------------------------------- |
| `plugins/rill/skills/`   | User-facing agent workflows, skills, and their local references       |
| `plugins/rill/adapters/` | Host-specific mapping for the current full-lifecycle adapter          |
| `packages/standard/`     | `@rill/standard` contracts and schemas shared by the repository       |
| `apps/api/`              | Private Bun API for identity, metadata and OpenAPI discovery          |
| `scripts/`               | Repository checks, release preparation and packaging, metadata        |
| `plugins/rill/evals/`    | Behavioral eval cases for the plugin, run by the host's own evaluator |
| `.github/`               | Workflows, Dependabot and collaboration files                         |

## Linux verification and version sources

The private root has no release version. Bun discovers `packages/*`
and `apps/*`.
The immutable `v0.1.0` tag is the release baseline. Each accepted squash
merge on `main` is the next first-parent commit and receives the next
`v0.1.N` release exactly once. `scripts/release-sequence.ts` derives the
candidate list; `scripts/package-release.ts` injects the version into the
plugin, host and Standard manifests and the Bun lockfile in a staged build.
`bun scripts/metadata.ts sync` keeps ordinary manifest identity fields
mirrored; release versions are injected only in the staged build.

`@rill/standard` exports `ToolchainSchema`, `mandatoryTools` and the inferred
`Toolchain` type. It is the portable toolchain contract: every mandatory tool
must be listed, with `tsdown` required for compiled distributions and `ruff`
when Python sources exist. Projects own their metadata and configuration.

The root `package.json` owns `appMeta` and the product description. The exact
workspace Standard comes from the same commit and its checked lockfile entry.
`src/manifest.ts` reads the project manifest and exposes the project-owned
`APP_SCHEMA`; use `src/index.ts` for API paths and release-unit-specific
versions and User-Agents. Oxlint rejects static, dynamic and CommonJS imports of
package manifests.

After changing metadata run `just metadata-sync`, then `just metadata-check`.
The latter compares without writing; no build hook rewrites source. Sync
mirrors the plugin version into Standard and derives the plugin and
marketplace manifests.
`just pins` checks the actual pinned inventory against the Standard baseline.

`just api` binds the private Bun API to `0.0.0.0` (default port 3000; set
`PORT` to override) and prints a direct client URL using a Tailscale IPv4 when
available, otherwise a private LAN IPv4. It fails when neither is available and
does not advertise loopback or a wildcard client URL. The host firewall and
network route must permit the intended client to reach the port. Under the
configured prefix, `/health` and `/ready` report liveness and startup readiness.
`/metadata` returns public identity; `?include=tools` adds the Standard baseline,
not local dependencies or versions. `/openapi.json` uses relative paths and lists
the prefix once in `servers`. The API Zod dependency mirrors the Standard pin.

`just secrets` runs pinned Gitleaks over Git history and the work tree with
redacted output and fails on any finding. `just shell` runs pinned ShellCheck
over tracked and unignored shell scripts. `just editorconfig` verifies every
tracked file against the mandatory `.editorconfig` baseline with pinned
editorconfig-checker. The release-binary tools run through
`toolchain/tool.sh`: it uses a PATH binary when its version matches and
otherwise fetches the checksum-pinned archive once into
`~/.cache/rill-toolchain`. Python tools run through `uv tool run` and JavaScript
tools through Bun, so no recipe repeats a URL, checksum or extraction step.
`just toolchain` requires the exact pinned `uv` and `just` on PATH; CI installs
them with maintained upstream actions and the bootstrap installs the same
versions.

- `.bun-version` pins Bun for bootstrap and commit-derived packaging. Root
  `packageManager` is a checked mirror for Turbo, not a second authority.
  Root `package.json` pins JS tools with exact devDependencies. Bun installs
  from `bun.lock`. No Node runtime is needed.
- `toolchain/versions.json` pins uv, managed Python, just, rumdl, Typos, Tombi,
  Ruff, Semgrep and the host CLI.
- `just install` and `just check` are the local and CI entry points. See
  [bootstrap instructions](../.github/CONTRIBUTING.md). Lefthook enforces
  staged Oxlint and Oxfmt checks and commitlint; CI additionally runs
  `just commits <base> <head>` on the PR range.
- `just typecheck` runs tsrs for root sources and delegates workspace checks
  to Turbo. `just test` runs the repository and hook suites, then runs the
  package graph. Turbo caches no-emit typechecks and the Standard
  tsdown build. `just build` emits ESM and declarations in
  `packages/standard/dist`. Tests always run, including independent rebuilds,
  byte comparison with the workspace archive and a clean external Bun install.
  `just standard-pack <path> <0.1.N>` injects the candidate release version and
  writes that archive.
- Repository gates include Oxlint, Oxfmt, dependency-cruiser, Knip, rumdl,
  Typos, Tombi (including hidden TOML), and uv-managed Ruff when Python
  files exist. Knip cannot infer the dependencies invoked only by just and
  Turbo; the root exclusions name those dependencies, not source files.
- `just semgrep` checks first-party sources including tests with the rules in
  `.semgrep/no-cheating.yaml`, then runs the full public `p/default` pack with
  metrics disabled. Three Pro-only module matchers cannot run on the community
  engine; their exact IDs are listed in the recipe. Recheck them on scanner or
  ruleset upgrades and remove exclusions as soon as the community engine can
  run them. Neither scan is cached.
- `just check` also enforces release mirrors and strict host validation for the
  marketplace and plugin. CodeQL remains an independent required check.

## Work intake and scope

Use `/rill:rill` for evidence-led engineering judgment. Fully specified, low-risk,
bounded work proceeds directly. For a new capability, inspect the current
implementation, repository instructions, local tools, native host features, and
maintained upstream options. Verify relevant claims against original sources and
state the concrete gap before custom implementation. Ask the Owner only when an
unresolved material decision would change the outcome.

GitHub issues own approved scope and observable acceptance. Read the owning
issue and any relevant parent decisions before editing, keep changes within that
scope, and use the repository's branch, review, release, and recovery rules.
Routine technical choices belong to the agent. Use the session's native Todo
for visible progress when work is tracked by a GitHub child issue. `grilling` is
optional and user-requested; it is not a required workflow stage.

For portable product lifecycle, contract and craft requirements, read the
[engineering policy](../plugins/rill/skills/rill/references/engineering.md).
The living requirements and current acceptance evidence are in
[#32](https://github.com/hughzadora/rill/issues/32). Native gates, independent
review and actual user evidence are distinct.

## Branch, worktree, and integration lifecycle

The operation steps, commit conventions, pull request contents, and post-merge
cleanup are in [CONTRIBUTING](../.github/CONTRIBUTING.md). The rules that
govern them:

- One focused branch per issue, cut from the latest `origin/main`. One writer
  per worktree; concurrent tasks get their own worktrees.
- Merge after the issue's required checks pass, then clean up the worktree and
  the branch immediately.
- Deleting a branch is a local cleanup decision, so confirm the exact branch
  landed and no worktree still uses it first: `git merge-base --is-ancestor`
  proves a merge commit, and `git cherry` proves a squash merge that ancestry
  alone cannot see. Then remove the worktree and delete the branch. Dirty,
  detached, unlanded and protected worktrees are kept.
- A clean `git worktree list` and `git branch` are part of completing a phase,
  not housekeeping to defer.
- Start the next issue from the fresh `main` tip.

## Native agent isolation

For consequential work, use fresh Claude Code sessions with role-specific
native permissions rather than prompt instructions, role names or worktrees as
boundaries. The researcher and reviewer expose read-only tools; the builder
writes only in a task-owned fixture or worktree and has no release authority.
The [Claude Code proof](native-isolation.md) records the structured tool-event
evidence, the reproducible check, and the limits of each native control.

## Review responsibilities

| Reviewer           | Responsibility                                                    | When                                                  |
| ------------------ | ----------------------------------------------------------------- | ----------------------------------------------------- |
| Implementing agent | Research, implementation, checks, issue and PR evidence           | Every change                                          |
| Local `/advisor`   | Independent code review, bounded defect classification            | Per change                                            |
| Architect          | Parent-level architecture, contracts, the integrated `main` state | Once at the parent gate; never per child issue        |
| Owner              | Product direction, scope, acceptance                              | Through the native decision mechanism when unresolved |

## Defect handling

Classify before fixing. Material product or contract deviations, correctness,
security, privacy, reliability, release and recovery, and required-gate defects
block the change.
Non-structural, non-behavioral, low-impact findings are recorded in the owning
issue, or fixed only when the correction is clear and bounded, and the work
moves on. There is no unbounded repair loop, no reopening a phase for polish, and
no escalating every small issue upward.

## Reading real session traces

Issue 15 asks for bounded evidence from traces that already exist, not new
telemetry. Local harness transcripts answer this without adding a collector, but
count invocations, not mentions: matching a command name as a substring also
counts pull-request bodies, review text, and error messages that quote it. Anchor
the match to the start of a command line, and keep a one-off tally in the owning
issue rather than in this handbook.

Separate required rechecks from avoidable feedback. Running the gate again after
the candidate changed is required. Iterating a rule one regex at a time,
rewriting a pull-request body to hit a line limit, and running a gate before
installing a new worktree's dependencies are self-inflicted loops that cost time
without producing evidence. What a transcript cannot show — tokens, wall-clock
per feature, Owner interventions — stays unknown instead of being estimated.

## Rebuild-level migrations

When migrating or replacing a subsystem:

1. Establish the fallback tag on the old state, for example
   `fallback/<area>-<date>`, so recovery is always possible. The tag is the
   recovery path, not a copy kept in the tree.
2. Clear the old implementation, its tests, configuration, and documentation in
   one delivery. Read old code from the tag when it is needed as reference.
3. Fully rewrite per the approved target architecture and current acceptance. The
   original code constrains outcomes, not structure. Compatibility layers,
   wrappers, aliases, deprecated APIs, and transitional shims do not survive; if
   temporary retention is unavoidable, the owning issue records the requirement
   and its removal condition.
4. Remove every remaining reference: old paths, symbols, flags, and documents
   are deleted in the same delivery, every caller is migrated, and the new
   design is proven by tests for its own contracts.

## Evals

Behavioral evaluation is a case suite under `plugins/rill/evals/`, run by the
host's own `claude plugin eval`: each case states its prompt, the tools it may
use and its graders, and the runner scores the outcome. The suite is not part
of `just check`, because it needs a signed-in account, network access and a
budget. `just evals` runs it; the tool must name a model, because the routing
names this host serves are not the ones a plugin ships with.

The workflow smoke test is `scripts/smoke-workflow.sh`. It drives a real
interactive Claude Code session in a pty with a throwaway workspace and config
directory, because `claude plugin eval` and `claude -p` never offer
`AskUserQuestion`. It proves that a material decision opens the native question
dialog and that routine facts and trivial bounded changes do not. Like the
model-backed evals, it needs a signed-in account and network access and is run
by hand, not in `just check`.

## Releasing

`main` is the only permanent development branch. Pull requests land by squash,
so one accepted merge produces one release candidate. A push to `main` runs
`verify` on the exact SHA, including documentation-only changes. The
`release` workflow wakes on a successful `ci` completion and reconciles the
trusted first-parent history from `v0.1.0`.

For each unpublished candidate, the reconciler requires a successful exact-SHA
CI run. Each matrix job uses its own commit and Bun pin to build with
`bun scripts/package-release.ts
<full-sha> <new-directory> <0.1.N>`. A single publisher proceeds only after
checking the tag target, asset names, sizes and digests. A matching published
release is a no-op; a partial draft resumes only its missing assets. Wrong
targets, digests, sizes, missing checks and non-immutable releases fail closed.
Publication never resets `main` and never marks an older rerun as latest.

Each release uploads the versioned plugin archive, the Standard package
archive, `SHA256SUMS` and `provenance.json`. Immutable releases are enabled;
verify `immutable: true` after publication. The formal marketplace install
uses the extracted, versioned release archive because a Git-branch install
reads the committed host manifest rather than the staging injection.

Install and rollback were exercised on `v0.1.7` in an isolated
`CLAUDE_CONFIG_DIR`: `gh release download` and `gh release verify-asset` both
exited 0, the archive extracted, and `claude plugin install rill@rill` reported
version 0.1.7 enabled. Removing the marketplace and reinstalling the verified
`v0.1.6` archive reported version 0.1.6, which is the rollback path. Run this
against a release tag, never a branch, and keep the config directory isolated so
the test cannot disturb an existing installation.

Protected branch rules and tag rules are owner-administered. Required checks,
squash-only merging, no force-push or deletion, and `refs/tags/v*` update and
deletion restrictions must be read back before the cutover is accepted.

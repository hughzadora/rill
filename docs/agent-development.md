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
derives identity fields and the marketplace archive URL, not release versions.
`just release-versions` rejects release versions in source manifests and the
Standard workspace lock entry.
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

Run `just toolchain` before diagnosing a failed install. Locally, `just` and
`uv` must be stable releases at or above their respective minimums in
`toolchain/versions.json`. The checker compares major, minor and patch
numerically. It accepts platform details after whitespace, as in
`uv 0.13.13 (x86_64-unknown-linux-gnu)`, but rejects attached prerelease and
build identifiers. CI and the documented clean install use those same minimums
as exact installation pins. Bun remains exact everywhere.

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

## Local feedback, hosted verification and independent review

Three layers answer three different questions, and no layer replaces another.

1. Local hooks give fast staged feedback through the pre-commit hook's
   Oxlint and Oxfmt checks on staged files. The commit-msg hook runs
   commitlint on the message; the pre-push hook runs repository-wide
   `just workflow-lint`. These hooks bound the edit loop rather than judge the
   complete candidate.
2. Hosted verification is authoritative for the exact candidate. The `verify`
   job runs the complete `just check` and packages the candidate. CodeQL and
   `semgrep-cloud-platform/scan` run as separate hosted checks, and `just check`
   also runs the full public and custom Semgrep scans. No local run substitutes
   for those exact-candidate results.
3. Independent review judges what deterministic output cannot prove: whether
   the behavior, contracts and risk are right. A read-only reviewer that did
   not implement the candidate returns the reviewed SHA, its findings and its
   evidence. Hosted CI, a self-review, an Advisor review and an Owner comment
   are not an independent review.

Local work stays scoped to the affected inputs: run changed sources through
`just lint` and `just format-check`, changed types through `just typecheck`,
and a changed module through its own `bun test test/<file>.test.ts`. A full
local `just check` remains mandatory for gate, toolchain and release changes
and for integrated phase acceptance, because those changes can move a check
that the affected-input subset never reaches.

## Work intake and scope

The [requirements baseline](https://github.com/hughzadora/rill/issues/32)
defines the product mission. The [Phase 3.1 parent](https://github.com/hughzadora/rill/issues/35)
defines integrated acceptance. Use the [engineering policy](../plugins/rill/skills/rill/references/engineering.md)
for portable lifecycle, contract and craft requirements.

The Architect owns research, technical direction, acceptance design and the
executable child issues. Before delivery, read the parent and child, inspect
current `main` and open PRs, and check native dependencies. Start only when
Preconditions, Target, Implementation, Contracts, Constraints, Verification,
Recovery and Delivery specify an executable change or evidence task. Keep one
native Todo per active child for live progress. GitHub owns the durable record.

Implement the selected solution. Diagnose bounded defects from the source and
fix them without weakening gates. If the plan conflicts with actual behavior,
return the file and symbol, command, result and conflicting requirement to the
Architect. Pause only the affected work. The Owner decides product intent,
budget, exceptional risk and final acceptance.

## Delivery and recovery

Follow [CONTRIBUTING](../.github/CONTRIBUTING.md) for commands and PR evidence.
The [bootstrap change](https://github.com/hughzadora/rill/issues/36) requires a
PR. The subsequent [distribution](https://github.com/hughzadora/rill/issues/37)
and [recovery](https://github.com/hughzadora/rill/issues/38) tasks require actual
observations, not empty PRs or new releases.

1. Record the primary checkout root, branch, HEAD, index, status and worktrees.
   Give each implementation issue a branch from current `origin/main` and a
   task-owned worktree with one writer. Do not stack unmerged changes.
2. Verify the candidate, including failure and recovery. Require `verify` and
   `analyze (javascript-typescript)` on the exact PR head and any independent
   review specified by the issue. A hosted check is not an independent review.
   The foreground primary coordinator owns the squash merge. A background
   implementer or reviewer returns the PR number, exact full head SHA, review
   evidence, findings and cleanup ownership to the foreground; it never merges.
   Preserve `--match-head-commit` so a stale head cannot be merged. If the actual
   foreground merge is denied, record the exact denial and stop without delegation
   around it.
3. Confirm the merged PR's head and merge SHA, first-parent history, issue
   closure and exact immutable release. If publication fails, use the existing
   reconciler. Never reset `main`, move a published tag or replace assets.
4. Compare the primary checkout with the initial snapshot. Fast-forward only
   a clean checkout with its index and files. Preserve unexpected changes.
   Remove only a clean, landed task worktree and its confirmed branch. Verify
   cleanup and the fresh base before starting the next unblocked child.
5. For evidence-only work, record exact versions, commands, outcomes and limits
   in the issue. Close it only after the required evidence passes. The Architect
   reviews integrated `main` and the exact release at the parent gate. Leave
   the parent open for review and Owner acceptance.

## Native agent isolation

For consequential work, use fresh Claude Code sessions with role-specific
native permissions rather than prompt instructions, role names or worktrees as
boundaries. Restricted builder and reviewer fixtures are least-privilege test
roles: the researcher and reviewer expose read-only tools, while the builder
writes only in a task-owned fixture or worktree and has no release or merge
authority. These restricted fixture settings must not be applied to the assigned
end-to-end Delivery Agent. The foreground primary coordinator owns routine child
PR squash merge, release verification and cleanup, subject to its actual session's
native permissions, GitHub authorization, required checks, independent review and
branch protection. If no authorized foreground coordinator is available or its
merge is denied, retain the reviewed PR and report the exact blocker; never
transfer the merge to a background agent.

Before treating delivery as blocked, inspect tool registration and the effective
native permissions of the actual interactive delivery session, then check GitHub
authorization, required checks and ruleset state. Record the exact tool call and
result for an actual permission denial or GitHub rejection. An Advisor assertion
or other advisory text is not itself a native denial or authorization decision.
If the session has the required capability and authorization and protections are
satisfied, continue the approved delivery. If a genuine higher-priority restriction
or native denial applies, preserve its exact evidence and stop that operation;
never bypass or route around it. The [Claude Code proof](native-isolation.md)
records structured tool-event evidence, reproducibility and each native control's
limits; historical proof does not establish this session's permissions.

The [historical proof](https://github.com/hughzadora/rill/issues/8) applies only
to the sessions it examined. Do not run model-backed checks without authorized
credentials, isolation and budget. For Phase 3.1, verify dirty-worktree recovery
in a disposable repository: modify tracked files in both worktrees, confirm Git
refuses to remove the dirty secondary without force, then verify both edits
survive. This tests Git, not session permissions. Likewise, local Visual Companion
tests do not prove reachability from another client.

## Defect handling

Apply the pragmatic defect and review policy in the portable
[engineering reference](../plugins/rill/skills/rill/references/engineering.md).
Material defects against required behavior, structural integrity, security,
privacy, reliability, recovery, applicable accessibility, product contracts or
mandatory gates block delivery. Record significant limitations in the owning
issue or PR; nonmaterial polish does not restart delivery or trigger another
review.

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

For an approved subsystem replacement, follow the owning project's recovery
policy. Consumers use only their own repository and installed release artifacts,
never Rill development sources or marketplace caches.

1. Before deletion, push the authorized fallback tag on the exact old commit and
   verify it from a fresh clone. Record the tag, SHA and recovery command in the
   owning issue. Stop on denied push, failed recovery verification or a
   destructive migration. A code tag does not restore data.
2. In **one isolated candidate**, clear the old implementation, rewrite against
   the approved design, migrate all callers and remove obsolete references,
   internal tests, configuration and docs. Preserve public compatibility unless
   a breaking change and its migration are explicitly approved. Retain a shim
   only for a requirement and removal condition recorded in the owning issue.
3. Test observable contracts and run all required gates and review on the final
   candidate. Never land a deletion-only or otherwise broken intermediate state
   on `main`. After landing, use the tag as a reference for a normal protected
   corrective PR; never reset `main`.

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
verify `immutable: true` after publication. The source marketplace points to
`releases/latest/download/rill-plugin.zip`. It is the archive, not the source
plugin manifest, that carries the published version.

### Native distribution verification

A trusted maintainer provisions the GitHub marketplace catalog and published
assets outside consumer agent sessions. Claude Code fetches and caches the public
catalog from Rill's GitHub repository; the observed disposable configuration
contained 93 cached repository files, including implementation sources. Consumers
install the versioned plugin archive through that marketplace and use their own
project sources. Consumer sessions must never read, clone, search or depend on
Rill's development repository or checkout/cache, including through MCP or semantic
search. This native install cache does not prove runtime access isolation; verify
effective native controls in actual consumer sessions and report limits. The
repository remains publicly readable; instructions and local checkout removal do
not prevent remote reads. Rill maintenance and trusted installation provisioning
are scoped exceptions for source access.

For release regression, use the consumer's GitHub Release marketplace procedure
in a fresh disposable `CLAUDE_CONFIG_DIR`; never substitute an extracted local
marketplace, archive path, source checkout or `--plugin-dir`. Separately download
published assets into fresh, empty directories outside consumer sessions. Resolve
the exact immutable tag and source commit; verify provenance and all asset
SHA-256 digests against release metadata and `SHA256SUMS`. Compare the ZIP plugin
content to the versioned TGZ plugin content. Check Standard from its exact release
archive with positive/negative contract cases, reject a corrupted same-name
archive and wrong version, then remove only the disposable installation.

The GitHub catalog currently installs the latest immutable Release archive. The
native marketplace procedure does not select an arbitrary historical version, so
rollback to an older release is not yet verified or documented as supported. Do
not use local artifacts as a workaround; preserve active installations and report
this recovery gap to the Architect for a GitHub Release marketplace solution.
These checks are distribution support evidence, not production acceptance; only
actual independent consuming-project delivery establishes product use. The
consumer installation procedure is in the packaged
[release guide](../plugins/rill/README.md#install-a-verified-release).

Protected branch rules and tag rules are owner-administered. Required checks,
squash-only merging, no force-push or deletion, and `refs/tags/v*` update and
deletion restrictions must be read back before the cutover is accepted.

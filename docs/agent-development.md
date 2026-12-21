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

The root `package.json` has no manually assigned release version. The immutable
`v0.1.0` tag is the release baseline; each accepted squash merge on `main`
produces one first-parent candidate and the next sequential `v0.1.N` release.
`scripts/release-sequence.ts` is the version authority. On `main`, source plugin
manifests describe the current accepted release. On a task branch, their
version is derived as the next squash merge after the current `origin/main`;
stale branches fail closed until updated. Detached CI checkouts distinguish a
current main commit, a PR merge candidate and a historical release commit.

The root `package.json` and `src/project-schema.ts` are the canonical source for
product identity, repository, license, plugin feature metadata and legal
structure. `src/layout.ts` and `src/manifest.ts` parse that schema at the
boundary. `scripts/metadata.ts sync` deterministically derives the root plugin,
Claude manifest, Codex manifest, shared Marketplace entry and explicit Skill
inventory. Claude and Codex manifest versions are both generated from the
Git sequence. Workspace Admin requires the Codex version even though the local
Codex CLI accepts it as optional. `metadata-check` compares without writing;
`release-versions` checks both host versions against the exact Git-derived
sequence and verifies packaged version parity. Never type or copy a release
version into a manifest manually.

`scripts/package-release.ts` derives the candidate version from the exact source
commit; callers supply no version argument. It stages and validates both host
manifests and the Standard package, then injects the same candidate version
into
the versioned artifacts and lockfile. The Marketplace resolves the repository
plugin directory; the immutable Release remains a versioned snapshot and
provenance record, not the Marketplace source.

`@rill/standard` exports `StandardEvidenceSchema` and
`OutcomeEvidenceSchema`. The schema validates a generic candidate/evidence
record with open-ended outcome names and consumer-defined implementation and
verification descriptions. It does not prescribe tools, languages, package
managers, CI providers or project schemas; it does not install executables or
prove that a gate actually ran. The normative Standard is the set of mandatory
engineering outcomes documented in `docs/engineering-standard.md`. Each
consumer discovers its actual environment and maps those outcomes to its own
native tools, scripts, hooks and hosted CI. Rill's pinned toolchain remains a
Rill-repository implementation choice only.

The root `package.json` owns `appMeta` and the product description. The exact
workspace Standard comes from the same commit and its checked lockfile entry.
`src/manifest.ts` reads the project manifest and exposes the project-owned
`APP_SCHEMA`; use `src/index.ts` for API paths and release-unit-specific
versions and User-Agents. Oxlint rejects static, dynamic and CommonJS imports
of
package manifests.

After changing product metadata or the Skill inventory, run
`just metadata-sync`, then `just metadata-check` and `just release-versions`.
Sync derives identity, explicit Skill paths and the repository-local
Marketplace
source from the canonical project manifest and filesystem. The version field
in
host manifests is a generated projection of the Git release sequence, not an
independent authority. The Standard source package and lock entry remain
unversioned; release staging injects the candidate version.
`just pins` checks Rill's own configured and pinned tool inventory; it does not
define a universal consumer toolchain.

`just api` binds the private Bun API to `0.0.0.0` (default port 3000; set
`PORT` to override) and prints a direct client URL using a Tailscale IPv4 when
available, otherwise a private LAN IPv4. It fails when neither is available
and
does not advertise loopback or a wildcard client URL. The host firewall and
network route must permit the intended client to reach the port. Under the
configured prefix, `/health` and `/ready` report liveness and startup
readiness.
`/metadata` returns public project identity only. Tool inventories and consumer
configuration are not exposed as a universal Standard contract.
`/openapi.json` uses relative paths and lists
the prefix once in `servers`. The API and Standard package share the
repository's Zod pin for reproducible
Rill builds; this is not a consumer dependency requirement.

`just secrets` runs pinned Gitleaks over Git history and the work tree with
redacted output and fails on any finding. `just shell` runs pinned ShellCheck
over tracked and unignored shell scripts. `just editorconfig` verifies every
tracked file against the mandatory `.editorconfig` baseline with pinned
editorconfig-checker. The release-binary tools run through
`toolchain/tool.sh`: it uses a PATH binary when its version matches and
otherwise fetches the checksum-pinned archive once into
`~/.cache/rill-toolchain`. Python tools run through `uv tool run` and JavaScript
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
  `toolchain/versions.json` pins uv, managed Python, just, rumdl, Typos, Tombi,
  Ruff, Semgrep and the host CLI.
  `just install` and `just check` are the local and CI entry points. `toolchain/actions.json`
  records every external GitHub Action's immutable SHA, version and verified
  runtime; `just action-pins` enforces workflow/registry parity. See
  [bootstrap instructions](../.github/CONTRIBUTING.md). Lefthook enforces
  staged Oxlint and Oxfmt checks and commitlint; CI additionally runs
  `just commits <base> <head>` on the PR range.
- `just typecheck` runs tsrs for root sources and delegates workspace checks
  to Turbo. `just test` runs the repository and hook suites, then runs the
  package graph. Turbo caches no-emit typechecks and the Standard
  tsdown build. `just build` emits ESM and declarations in
  `packages/standard/dist`. Tests always run, including independent rebuilds,
  byte comparison with the workspace archive and a clean external Bun install.
  `just standard-pack <path>` derives the version from the same release
  sequence and writes the Standard archive; callers never supply a version.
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
  `just check` also enforces release mirrors and strict host validation for the
  marketplace and plugin. CodeQL remains an independent required check.

## Headless GitHub CLI tools

Use native, non-interactive `gh issue`, `gh pr`, `gh run` and `gh api`
commands
as the default interface. Prefer `--json`/`--jq` for machine-readable results.
Do not invoke TUI extensions such as `gh-dash` from an unattended agent.

The current headless host has these optional extensions installed:

- `gh poi` (`seachicken/gh-poi` v0.18.8): local branch cleanup for merged PRs.
  Default behavior is merged-only. Run `gh poi --dry-run` first and inspect the
  candidate list before any cleanup. Do not use `--state closed` by default:
  closed PRs can be unmerged. It cleans local branches/worktrees, not remote
  branches on GitHub.
- `gh grep` (`k1LoW/gh-grep` v1.2.6): cross-repository code search through the
  GitHub API. Narrow every query with `--owner`, `--repo` and especially
  `--include`; broad scans can be slow and API-intensive. Native code search or
  local search remains preferable when sufficient.
- `gh pr-artifact` (`github/gh-pr-artifact` v0.5.1): publish, list and read
  commit-associated native Pull Request Artifacts. This is distinct from
  GitHub Actions workflow artifacts.
- `gh act` (`nektos/gh-act` v0.2.99): installed on this host as an optional
  local workflow simulator (the extension manifest is not pinned). Do not
  invoke
  it automatically. Run it only when the Owner explicitly requests `gh act`
  simulation; ordinary workflow edits, diagnostics or verification requests
  are not consent. Docker is required and local emulation is not hosted CI.

`gh copilot` is optional and must not be installed or invoked unless the Owner
already has the required Copilot subscription. `gh act` is strictly opt-in:
run
it only when the Owner explicitly asks for local
Actions simulation. A request to create, inspect, debug or optimize a workflow
is not consent to invoke it. It requires Docker, emulates GitHub imperfectly,
and never replaces hosted CI. The installed `rill:github-actions` Skill owns
workflow/action architecture, security, lifecycle, CI-minute budgeting and
failure recovery. None of these extensions is required by Rill consumers or
plugin
installation. Never add a TUI-only extension to agent instructions.

## Work intake and GitHub records

The [requirements baseline](https://github.com/hughzadora/rill/issues/32)
defines Rill's product intent. The [Phase 3.1
parent](https://github.com/hughzadora/rill/issues/35)
tracks integrated readiness. Use the [engineering
policy](../plugins/rill/skills/rill/references/engineering.md)
for portable lifecycle, contract and product-craft requirements.

An Issue is the requirements and authorization record. Write it around five
core elements: Goal, Context, Deliverables, Constraints and Acceptance. Expand
only where risk and complexity need more precision. Do not require an
eight-part
implementation plan, exact file list, ordered edits or fixed ceremony.
Acceptance
must describe observable results and proportionate evidence, including
relevant
positive, negative, failure, recovery and integration behavior.

A PR is the implementation and delivery record. It explains what changed and
why, records material implementation choices, actual verification, required
independent review, remaining limitations and recovery. Do not copy PR results
or check logs into the Issue. GitHub already exposes candidate SHA, hosted
check
status, reviews and merge metadata. For evidence-only work with no source
change
or appropriate PR, record the result in the owning Issue comment or a linked
native artifact.

Before starting or resuming work, read the complete Issue body and comments,
then the linked PR body, conversation comments, review submissions and
unresolved inline review threads. Comments can carry later Owner decisions
that
supersede older body text. Reconcile the latest authority before acting. When
a
durable requirement changes, update the Issue body and leave the comment as
historical decision evidence. Do not treat comments as disposable, but do not
turn them into progress diaries. A native Todo is optional and useful only
when
it materially improves live coordination.

Architect is an optional role and cost optimization, not a workflow
prerequisite.
A solo agent must be able to perform material research, product/technical
analysis, architecture, acceptance design, implementation, verification and
routine recovery. Multiple agents may divide independent work, but the primary
agent remains accountable for integration and delivery. The Owner retains
product intent, budget, exceptional risk and final acceptance.

## Delivery and recovery

Follow [AGENTS.md](../AGENTS.md) for the repository's authoritative roles,
authorization and merge boundaries, and
[CONTRIBUTING](../.github/CONTRIBUTING.md)
for branch, PR, merge, release and cleanup commands. The portable Rill
[Action Workflow](../plugins/rill/skills/rill/SKILL.md) defines the reusable
agent decision loop; this handbook does not create another authority.

Begin from the current default branch, preserve unrelated work and use one
writer
per task worktree. Use a task branch and PR as the normal integration
boundary;
never push development directly to default. Merge using the
repository-supported
method after required exact-candidate checks and any required independent
review pass. Rulesets and Auto-merge are optional host features. Never reset
default, force-push shared branches, bypass native protections, rewrite
published releases or delete unrelated work. Verify the landed SHA, release
identity and task-owned cleanup as applicable.

## Verification layers

Keep three evidence layers distinct. Local hooks provide fast staged feedback
on the inputs they cover. Hosted `verify` runs the complete `just check` on
the exact candidate; CodeQL and Semgrep remain separate hosted security
checks.
Independent review assesses behavior, contracts and material risk that
mechanical checks cannot prove. Hosted CI is not independent review.

Use affected native checks and relevant contract tests for ordinary changes.
Run full local `just check` for gate, toolchain and release changes and for
integrated phase acceptance. Never remove or weaken the complete hosted gate
or
security coverage to reduce local feedback cost.

## Native agent isolation

For consequential work, use fresh Claude Code sessions with role-specific
native permissions rather than prompt instructions, role names or worktrees as
boundaries. Restricted builder and reviewer fixtures are least-privilege test
roles: the researcher and reviewer expose read-only tools, while the builder
writes only in a task-owned fixture or worktree and has no release or merge
authority. These restricted fixture settings must not be applied to the
assigned
end-to-end Delivery Agent. The foreground Delivery Agent must use an
appropriately authorized native session and the repository's protected
delivery
procedure. The fixture profiles are least-privilege tests, not identities for
the assigned end-to-end agent.

Before treating delivery as blocked, inspect tool registration and the
effective
native permissions of the actual interactive delivery session, then check
GitHub
authorization, required checks and ruleset state. Record the exact tool call
and
result for an actual permission denial or GitHub rejection. An Advisor
assertion
or other advisory text is not itself a native denial or authorization
decision.
If the session has the required capability and authorization and protections
are
satisfied, continue the approved delivery. If a genuine higher-priority
restriction
or native denial applies, preserve its exact evidence and stop that operation;
never bypass or route around it. The [Claude Code proof](native-isolation.md)
records structured tool-event evidence, reproducibility and each native
control's
limits; historical proof does not establish this session's permissions.

The [historical proof](https://github.com/hughzadora/rill/issues/8) applies
only
to the sessions it examined. Do not run model-backed checks without authorized
credentials, isolation and budget. For Phase 3.1, verify dirty-worktree
recovery
in a disposable repository: modify tracked files in both worktrees, confirm
Git
refuses to remove the dirty secondary without force, then verify both edits
survive. This tests Git, not session permissions. Likewise, local Visual
Companion
tests do not prove reachability from another client.

## Defect handling

Apply the pragmatic defect and review policy in the portable
[engineering
reference](../plugins/rill/skills/rill/references/engineering.md).
Material defects against required behavior, structural integrity, security,
privacy, reliability, recovery, applicable accessibility, product contracts or
mandatory gates block delivery. Record significant limitations in the owning
issue or PR; nonmaterial polish does not restart delivery or trigger another
review.

## Rebuild-level migrations

For an approved subsystem replacement, follow the owning project's recovery
policy. Consumers use only their own repository and installed release
artifacts,
never Rill development sources or marketplace caches.

Before deletion, push the authorized fallback tag on the exact old commit
and
verify it from a fresh clone. Record the tag, SHA and recovery command in
the
owning issue. Stop on denied push, failed recovery verification or a
destructive migration. A code tag does not restore data.
In **one isolated candidate**, clear the old implementation, rewrite
against
the approved design, migrate all callers and remove obsolete references,
internal tests, configuration and docs. Preserve public compatibility
unless
a breaking change and its migration are explicitly approved. Retain a shim
only for a requirement and removal condition recorded in the owning issue.
Test observable contracts and run all required gates and review on the
final
candidate. Never land a deletion-only or otherwise broken intermediate
state
on `main`. After landing, use the tag as a reference for a normal protected
corrective PR; never reset `main`.

## Behavioral evaluation

Behavioral evals are optional supporting evidence, not a mandatory delivery
stage. Use the host's native evaluator only when the task, available budget
and
expected information value justify it. Do not run model-consuming evaluations,
synthetic products or paid experiments without explicit authorization. A
static
fixture or unrun eval case is not evidence of runtime behavior. Record actual
invocation, candidate, result and limitations in the owning PR; for
evidence-only
work, use the owning Issue comment or linked artifact.

## Releasing

`main` is the only permanent development branch. Pull requests land by squash,
so one accepted merge produces one release candidate. A push to `main` runs
`verify` on the exact SHA, including documentation-only changes. The
`release` workflow wakes on a successful `ci` completion and reconciles the
trusted first-parent history from `v0.1.0`.

For each unpublished candidate, the reconciler requires a successful exact-SHA
CI run. Each matrix job uses its own commit and Bun pin to build with
`bun scripts/package-release.ts <full-sha> <new-directory>`. The packager derives
its version from the exact candidate commit. A single publisher proceeds only
after
checking the tag target, asset names, sizes and digests. A matching published
release is a no-op; a partial draft resumes only its missing assets. Wrong
targets, digests, sizes, missing checks and non-immutable releases fail
closed.
Publication never resets `main` and never marks an older rerun as latest.

Each release uploads the versioned plugin snapshot, the Standard package
archive,
`SHA256SUMS` and `provenance.json`. Immutable releases are enabled; verify
`immutable: true` after publication. Claude Code and Codex Workspace resolve the
repository-local `./plugins/rill` folder from the shared Marketplace catalog.
The Release ZIP is a verified snapshot, not the Marketplace plugin source.

### Native distribution verification

Claude Code adds the shared GitHub repository Marketplace and installs
`rill@rill`. Codex Workspace Admin imports the same repository with Path
`.claude-plugin` and Branch `main`, then configures workspace access and uses
**Sync now** after repository updates. A merged commit or release does not
prove
that Workspace imported or synced Rill; read back the actual Admin report
before
claiming publication or member availability.

The root `package.json` and Zod project schema are canonical for product
identity, license, plugin metadata and features. Host manifests and
Marketplace
metadata are generated projections. Their version is derived from the exact
first-parent release sequence; metadata sync and release gates reject stale or
manually copied values. Never type a version into a manifest or packaging
command.

The public Rill repository is the Marketplace source and remains remotely
readable. Instructions, scoped credentials and local checkout removal do not
prevent public remote reads. Consumer sessions must not independently read,
clone, search or depend on Rill source or maintainer caches; verify actual
native
controls in the selected consumer session and report limits. Marketplace
installation is not proof of source isolation. Rill maintenance and trusted
Marketplace provisioning are scoped source-access exceptions.

For release regression, use Claude Code's native repository Marketplace in a
fresh disposable `CLAUDE_CONFIG_DIR`; do not substitute an extracted local
Marketplace, archive path, source checkout or `--plugin-dir`. Separately download
immutable Release assets outside consumer sessions. Verify the exact tag and
source commit, provenance, asset names/sizes and SHA-256 digests against
GitHub
release metadata and `SHA256SUMS`. Compare the plugin snapshot with the plugin
folder in the exact source commit. Check Standard from its exact Release
archive
with positive and negative contract cases; reject corrupted assets and
mismatched
versions. Remove only the disposable installation.

The repository Marketplace follows its configured Git reference. Historical
rollback through the native Marketplace procedure has not been verified. Do
not
rewrite a published tag or install a local archive as a workaround; preserve
active installations and report the recovery limit until a supported native
sync procedure is established. Distribution checks are supporting evidence,
not
production acceptance; actual independent consuming-project delivery is needed
to establish product use. See the packaged
[plugin install guide](../plugins/rill/README.md).

Protected branch rules and tag rules are owner-administered. Required checks,
squash-only merging, no force-push or deletion, and `refs/tags/v*` update and
deletion restrictions must be read back before the cutover is accepted.

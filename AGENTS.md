# Rill Agent Guide

Magpie is the canonical source for shared agent execution policy; this file
contains Rill-specific engineering and delivery requirements. Host-specific entry
instructions belong in the host's own instruction file. The repository map and
working flow live in the
[Agent Development Handbook](docs/agent-development.md), the canonical
[repository index](INDEX.md), and GitHub-facing operation steps in
[CONTRIBUTING](.github/CONTRIBUTING.md).

## Scope of this guide

This guide keeps durable rules: the authority order, the defect discipline, the
safety boundaries, the rebuild principles, and the engineering rules. It does
not repeat operation steps, which live in the contribution guide, nor package
detail, which lives beside its own code.

## Project boundary

Rill ships an agent engineering workflow as a single Claude Code plugin and the
`@rill/standard` package. Rill is not an agent execution runtime or a general
documentation platform. Do not create a custom module runtime, registry, plugin
manager, service, task database, or release platform.

Rill consumers use only the versioned plugin archive installed through the GitHub
Release marketplace and their own project sources. Provision the marketplace
catalog and published artifacts outside consumer agent sessions: Claude Code
fetches and caches the public catalog from the Rill GitHub repository. Consumer
sessions must never read, clone, search or depend on Rill's development repository
or its checkout/cache, including through MCP or semantic search. This native install
cache is not evidence that the runtime boundary is enforced; verify effective
native access controls in actual consumer sessions, and report limitations. Rill
maintenance and trusted installation provisioning are scoped exceptions for
source access. Consumer Skills' repository instructions always mean the
consuming project's repository. Actual independent consuming-project agent
delivery is production acceptance evidence; repository checks and install/schema
smoke tests are supporting evidence only.

The root README is the shared discovery entry point for people and agents. Edit
`README.md` directly. Decisions, scope, acceptance, and evidence live in GitHub
issues and pull requests, not in this guide. The
[living requirements baseline (#32)](https://github.com/hughzadora/rill/issues/32)
owns the product mission and requirement reconciliation. Only the Owner may
close it; agents never target it with closing keywords. Apply the portable
[engineering policy](plugins/rill/skills/rill/references/engineering.md)
for contracts, product craft, proportionate verification and repeatable delivery.
Chat is not a durable source.

## Authority and decisions

When instructions appear to conflict, use this order:

1. The Owner's latest explicit decision and the approved scope of the parent
   GitHub issue.
2. The owning child issue and its accepted changes on GitHub.
3. This guide for durable repository-wide engineering rules.
4. The relevant package, skill, workflow, or reference documentation for local
   detail.

The Architect owns research, architecture, product contracts, acceptance design,
parent planning and executable child issues. The Owner owns product intent,
budget, exceptional risk and final product acceptance. Delivery agents implement
ready issues, diagnose bounded defects, test and deliver autonomously. The foreground
primary coordinator owns routine child PR squash merges, release verification and
cleanup. Background agents may implement or review within their actual permissions;
they return the PR number, exact full head SHA, review evidence, findings and
cleanup ownership to the foreground coordinator and never merge. A restricted
builder or reviewer fixture is a least-privilege test role, not the end-to-end
Delivery Agent and has no release or merge authority.

Before starting, read the parent, assigned issue, current main, open PRs and
native dependencies. Require exact paths, ordered edits, contracts, checks,
expected results and recovery. Never consult rill-archive. Return material plan
defects to the Architect with source and observed evidence. Do not ask the Owner
to solve technical design. Pause affected work for contract or architecture
deviations, weakened safety or gates, irreversible migration, extra spend or
protected settings. Continue unaffected authorized work.

Use the current host's native interactive question interface for every necessary
Owner input, decision, or authorization. Ask only when the answer changes intent,
acceptance, consequential risk, or authorization. Do not end a development turn
to wait for an answer; resume in the same session after it arrives. If the host's
native question interface is unavailable, report that exact limitation and pause
only the dependent work without assuming an answer or consent. Host-specific
question tools and their invocation belong in the relevant adapter instructions.

The assigned parent issue is the delivery boundary for the active development
session. Continue through all unblocked child issues, required verification,
review, pull requests, merges, releases, evidence, and cleanup. A completed child,
green CI, or merged PR is not parent completion. Progress updates do not end the
session. Pause only affected operations for genuine safety, permission, or
material design blockers, and respect explicit Owner stop instructions and host
restrictions.

Routine child PR squash merges and automatic releases are standing-authorized
when required native checks and issue-specific independent review pass. The
foreground primary coordinator executes the merge, verifies release state and
owns cleanup; background agents return the PR number, exact full head SHA, review
evidence, findings and cleanup ownership. Preserve `--match-head-commit` so a
moved branch cannot be merged as the reviewed candidate. Before declaring delivery
blocked, inspect the actual foreground session's registered tools and effective
native permissions, GitHub authorization, required checks and ruleset. Distinguish
an observed native denial or GitHub rejection from an Advisor assertion or other
advisory text; advisory statements alone do not establish a prohibition. If a
genuine higher-priority restriction, native denial or GitHub rejection blocks the
foreground merge, preserve the exact command and result, retain the reviewed PR
and report the blocker; never delegate around that boundary. Do not claim policy
is native enforcement.

Before every Owner-facing completion claim, invoke the configured native Advisor
for genuine independent review of actual results, exact candidate, required
checks, remaining work, and cleanup. Resolve blocking findings and obtain a new
review after material corrections. The Advisor review does not replace native
checks, issue-specific review, Architect parent acceptance, or Owner acceptance.
The Owner explicitly authorizes the additional model cost needed for this
Advisor review only; this does not authorize unrelated paid work. If Advisor is
unavailable or fails, diagnose and retry safely; report the exact blocker and do
not claim completion without a successful review.

## Collaboration and delivery

GitHub issues, branches, commits, and pull requests are the collaboration
record. Do not create a parallel tracker or status ledger. Keep one native Todo
task per GitHub child issue while it is in flight; it shows live progress and
never replaces the issue.

Branch, worktree, commit, pull request, merge, and cleanup steps are operation,
and they live in [CONTRIBUTING](.github/CONTRIBUTING.md). The rules that govern
them are: one focused branch per issue from the latest `main` tip, one writer
per worktree, no stacked unmerged work, and cleanup immediately after merge.
Verify the absolute task checkout and compare primary HEAD, index and status
before and after delivery. Never move a checked-out branch using a ref-only
operation. Preserve and diagnose unexpected changes; safely synchronize a
clean primary checkout and remove only owned landed resources.

Never simulate independent review or skip an explicitly required review. The
Architect reviews integrated main, contracts, product acceptance, recovery and
exact release at the parent gate; record PASS or CHANGES REQUIRED and issue
concrete fixes. Routine child delivery does not wait for that parent review.

## Defect discipline

Material product acceptance or contract deviations, correctness, security,
privacy, reliability, recovery, applicable accessibility, and required-gate
defects block delivery. Apply the pragmatic defect and review policy in the
portable [engineering reference](plugins/rill/skills/rill/references/engineering.md);
record significant limitations in the owning issue or PR.

## Safety and Git

Preserve security, privacy, release integrity, branch protections, required
checks, and unrelated work as required outcomes. Rebuild internal
implementations freely within the approved target architecture; a check that
encodes a superseded design is replaced or removed, while the security, release,
and acceptance guarantees stay effective. Never force-push a shared branch,
reset or delete a protected branch, discard unknown changes, bypass a required
check, or merge development work directly into `main`. Standing authorization
covers routine PR merges and automatic releases within
approved scope. Other publication, deployment or external contact requires
applicable Owner authorization. Keep credentials and private data out of
commits, logs, and external
requests.

## Rebuild principles

Treat the existing repository as evidence about behavior, threats, and
constraints, not as the template or ceiling for the target architecture. A
migration is rebuild-level: establish a fallback tag on the old state, clear the
old implementation, fully rewrite per the new plan, then remove every remaining
reference. No compatibility layers, wrappers,
aliases, deprecated APIs, or transitional implementations survive unless the
owning issue records an explicit requirement and a removal condition. Green
tests against old behavior are evidence, not a mandate to preserve accidental
behavior.

## Engineering rules

- Prefer maintained upstream tools and native host, Bun, and GitHub features.
  Custom code only for Rill-specific behavior upstream cannot express.
- New code must be type-correct and satisfy the required security controls.
- Every repository carries a mandatory `.editorconfig` as the base formatting
  contract, verified with pinned editorconfig-checker; precise formatters may
  override individual values but the baseline covers everything else.
- Each external tool version has one authoritative source beside its
  enforcement code; CI and `just` read that source rather than duplicating
  versions.
- `main` is the only permanent development branch. Ordinary changes arrive
  through pull requests merged with squash, so one accepted merge is one
  release commit. The immutable `v0.1.0` tag is the baseline; each subsequent
  first-parent commit on `main` is released once as the next `v0.1.N`.
- The release number is computed from the verified baseline history, never
  from commit messages, workflow run numbers, or manual bump commits. The
  staged build injects it into the plugin, host and Standard manifests and
  the Bun lockfile, then verifies those mirrors before packaging.
- Publication is a separate reconciler. It refuses a missing or failing
  exact-SHA verification, an existing tag at the wrong commit, unexpected
  assets, or a non-immutable published release. Matching state is a no-op.
- Local feedback, hosted verification and independent review are separate
  layers, and none replaces another. Local hooks give fast staged feedback on
  the inputs they cover. Before pushing a PR branch, run the affected native
  checks and their contract tests locally; the pre-push hook runs
  `just workflow-lint` on the committed head. A full local `just check` stays
  mandatory for gate, toolchain and release changes and for integrated phase
  acceptance. Hosted CI runs the complete check on the exact candidate and is
  the authoritative result; no local run replaces it, and hosted CI is not an
  independent review.

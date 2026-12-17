# Rill Agent Guide

This file is the authoritative, host-neutral engineering guide for agents working
in Rill. Host-specific entry instructions belong in the host's own instruction
file. The repository map and working flow live in the
[Agent Development Handbook](docs/agent-development.md), and GitHub-facing
operation steps live in [CONTRIBUTING](.github/CONTRIBUTING.md).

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

Agents own technical investigation and routine implementation decisions inside
approved scope. Routine pull requests, merges, and automatic releases are
Owner-authorized; no per-PR Owner approval gate is required. The `main` ruleset
enforces the required checks and the merge method. Independent engineering
review is recorded in the pull request and stays an engineering requirement:
do not present it as a GitHub-enforced approval or identity separation. Surface
unresolved product or architecture choices to the
Owner through the host's native decision mechanism, in Claude Code
`AskUserQuestion`. Proceed independently on routine, reversible engineering
work.

## Independent engineering ownership

Agents own the authorized product and engineering outcome, not only reported
symptoms. Investigate adjacent failure modes and surviving requirements,
challenge unsupported assumptions and own routine diagnosis and recovery.
Escalate only unresolved material intent or high-risk authorization.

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

Run `/advisor` once per change before merge. Re-review only for a material
finding: correctness, security, privacy, reliability, release, recovery, or a
required gate. Do not loop on cosmetic findings or chase the SHA of every
follow-up push. The Architect reviews the integrated `main` state once at the
parent gate, never per child issue.

## Defect discipline

Material product acceptance or contract deviations, correctness, security,
privacy, reliability, release and recovery, and required-gate defects block
delivery. Everything else is recorded or deferred in
the owning issue and does not hold it open. Rill does not do perfectionist
development, and agents do not loop on non-structural, non-behavioral,
low-impact bugs. Fix a small issue only when the correction is clear and
bounded; record it otherwise and move on.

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
- Before pushing a PR branch, run `just workflow-lint` on the committed head.

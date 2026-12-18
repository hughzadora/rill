# Rill Agent Guide

Magpie is the canonical source for shared agent execution policy; host-specific
entry instructions live in the host adapter. This file contains only durable
Rill-specific requirements. The repository map and operation details live in
the [Agent Development Handbook](docs/agent-development.md),
[repository index](INDEX.md), and [CONTRIBUTING](.github/CONTRIBUTING.md).

## Product boundary and authority

Rill ships portable agent Skills through one GitHub repository marketplace
recognized by Claude Code and OpenAI Workspace/Codex, plus the
`@rill/standard` package. The Marketplace source is `plugins/rill`; immutable
GitHub Releases remain versioned snapshots and Standard package distribution.
Rill is not an agent runtime or documentation platform.
Do not add a custom runtime, registry, plugin manager, task database, parallel
tracker, or release platform without an approved and evidenced requirement.

Rill consumers use the repository-native Marketplace for Skills and verified
versioned Release assets for Standard, with their own project sources. Consumer
sessions must not independently read, clone, search or depend on Rill's
development repository or maintainer checkout/cache. Rill maintenance and
trusted Marketplace provisioning are scoped source-access exceptions. Verify
actual native access boundaries where relevant; prompts and installation caches
do not prove isolation. Consuming
projects own their lifecycle.

The root README is the shared discovery entry point. GitHub Issues and PRs own
different parts of the delivery record. An Issue defines the outcome and
authorization through Goal, Context, Deliverables, Constraints and Acceptance.
A PR records the actual change, implementation rationale, verification, review,
limitations and recovery. Do not copy PR implementation logs or delivery
conclusions into the Issue. Before starting or resuming, read the complete Issue
body and comments, then the linked PR conversation, reviews and unresolved
review threads. Comments may contain later Owner decisions; reconcile them with
the current body before acting. Update the Issue body when a durable requirement
changes, leaving comments as decision history. Routine progress belongs in
neither. Evidence-only work with no appropriate PR may record its result in the
owning Issue comment or a linked native artifact. Issue #32 is Rill's living
requirements baseline; only the Owner may close it. Never use closing keywords
for #32. Keep repository-specific architecture, tooling, release and operational
constraints in their owning records. Chat is not a durable source.

When requirements conflict, follow the latest explicit Owner decision and
approved parent scope, then the owning child issue, this guide, and relevant
local package/skill documentation. Ideas are proposals, not requirements.

## Roles and delivery

The Owner defines product intent, budget, exceptional risk authorization and
final product acceptance. The Architect owns material product analysis,
research, architecture, contracts, acceptance design, parent planning and
integrated engineering review. Delivery agents own implementation planning,
investigation, execution, verification, routine recovery and authorized delivery.
Resolve material design questions before dependent work; agents choose
implementation details within established contracts.

Define each delivery unit by outcome, relevant context, constraints, deliverables
and observable acceptance criteria. Exact paths, ordered steps, commands,
recovery procedures or other implementation detail are required only when needed
to preserve a contract, compatibility, reproducibility or control material risk.
Do not impose a fixed issue template or require Architects to prescribe routine
implementation details.

Proceed autonomously through authorized, unblocked work. The Owner grants
standing authorization for the complete development lifecycle in the
repository explicitly assigned by the current Owner task, and only for
task-owned
or Owner/owning-Issue-named work items. Authorized operations include task
branches, commits, task-branch pushes, Issue/PR updates, CI retries, PR squash
merges, versioned releases and task-owned cleanup. Do not request per-command,
per-PR, per-merge or routine release approval. Merge only after required checks
pass on the exact current PR head and any independent review required by the
owning Issue or applicable host risk policy is complete; use protected GitHub
auto-merge with an exact-head guard. Do not push
directly to the default/protected branch. Continue unaffected work
when blocked. Escalate only unresolved product intent, new or increased paid
spend, production deployment/migration, live external publication, purchases,
security or permission changes, protected settings, credential/secret writes or
rotations, destructive deletion, exceptional risk or missing authorization.
Never bypass native permissions or branch protections.

The foreground coordinator owns integration, exact-candidate verification,
protected auto-merge, release and task-owned cleanup. Background implementers
and reviewers return scoped evidence and never merge. The Architect reviews
integrated parent outcomes; routine child delivery does not wait for parent
review. The Owner retains final product acceptance. Distinguish implementation,
verification, independent review, Architect review and Owner acceptance. Never
simulate approval or self-approve a required independent review.

These are responsibility boundaries, not authenticated identities. Actual
permissions come from the active host session, GitHub identity and repository
rulesets. Instructions and role names do not enforce access control. The
foreground coordinator must use an appropriately authorized session; restricted
background sessions must not be used to route around native denials.

## Release publisher credential

The existing protected Release workflow remains the only publication path.
For historical candidate tags whose workflow files differ from the current
default branch, GitHub requires `Contents: write` and `Workflows: write`.
The built-in Actions `GITHUB_TOKEN` cannot receive `Workflows: write`.
The isolated `publish` job therefore reads `secrets.RILL_RELEASE_TOKEN` and
exposes it only to `release-publish.ts`.

Use a fine-grained PAT restricted to `hughzadora/rill` with only
`Contents: read/write` and `Workflows: read/write`. Do not create a GitHub App,
use a classic broad PAT, grant Ruleset bypass, change repository permissions,
or publish manually. The Owner must create the fine-grained token and add it
as the repository Actions secret `RILL_RELEASE_TOKEN`; agents must never
create, read, print, or write the credential. If the secret is absent, the
publish job must fail closed before remote publication.

## Unattended solo-agent execution

Rill is designed for pure-agent and solo-agent delivery. The foreground agent
completes the normal development lifecycle autonomously within the current
Owner-assigned repository and task scope. Do not introduce enterprise-style
per-command, per-PR, per-merge, routine progress or mandatory Advisor approval
gates. Parent-level Architect review is an integrated outcome gate, not a
synchronous dependency for every child PR. Independent review is conditional
on the owning Issue or material risk.

When native authorization is genuinely required, use the host's interactive
authorization mechanism. In Claude Code, use `AskUserQuestion` to request a
precise Owner decision containing the operation and target, reason, expected
impact, reversibility and budget effect, with approve/decline choices. After
approval, resume the same task. Never ask the Owner to debug PATH, install
routine project dependencies or execute normal commands manually. Diagnose
and repair the execution environment first. A conversational answer never
bypasses native permissions.

## Collaboration and safety

For headless GitHub work, use native non-interactive `gh issue`, `gh pr`,
`gh run` and `gh api` commands with JSON output where useful. Never invoke TUI
extensions such as `gh-dash` from an unattended agent. Optional host-side aids:
`gh poi` for local merged-branch cleanup (default merged-only; inspect with
`--dry-run` before any deletion; it does not delete remote branches) and
`gh grep` for targeted cross-repository code search (always narrow with
`--include`; it can be slow and API-intensive). `gh copilot` is optional and
requires an existing subscription. `gh act` v0.2.99 is installed on the
development host and strictly opt-in: invoke it only when the Owner explicitly
commands local `gh act` simulation. A request to edit, inspect, optimize or
validate a workflow is not permission to run it. It requires Docker and never replaces
hosted CI. These extensions are host conveniences, not Rill consumer
dependencies; native GitHub CLI remains sufficient. For any GitHub Actions
workflow/action task, invoke the installed `rill:github-actions` Skill; it owns
the complete workflow lifecycle, security, diagnostics, CI budget and recovery
reference. Never use a hosted Actions run as a substitute for cheap local
checks.

GitHub issues, branches, commits and PRs are the durable collaboration record.
Do not create a parallel tracker. Follow [CONTRIBUTING](.github/CONTRIBUTING.md)
for branch, worktree, PR, merge and cleanup operations. Preserve one writer per
worktree, exact-candidate checks, stale-head protection and unrelated work.
Verify actual permissions and hosted protections; do not claim Markdown
instructions enforce isolation. Never force-push shared branches, reset or
delete protected branches, discard unknown changes, bypass required checks or
merge development work into `main` outside the protected PR/auto-merge workflow.

Pause only affected work when continuing would violate a contract, weaken
security/privacy/quality gates, perform an irreversible action, exceed budget or
authorization, or cross a protected boundary. Investigate alternatives and
continue safe independent work. Ask the Owner only when unresolved intent,
acceptance, exceptional risk or authorization materially changes the outcome.
Use the host's native interaction capability where available; never infer
consent.

Review material changes against the repository [review guide](REVIEW.md). The
review guide is a risk checklist, not a new approval layer; the owning Issue and
existing deterministic gates remain authoritative.

## Engineering and release contracts

Prefer maintained upstream tools and native host, Bun and GitHub capabilities.
Custom code should address demonstrated Rill-specific gaps. Preserve correctness,
security, privacy, reliability, recovery, applicable accessibility and mandatory
engineering gates. Use deterministic checks for objective requirements and
independent review required by the owning Issue or applicable host risk policy.
Verify actual behavior against the exact
candidate and relevant failure/recovery states.

The established release contract remains authoritative: `main` is the only
permanent development branch; changes arrive through squash-merged PRs; immutable
`v0.1.0` is the baseline; subsequent first-parent commits map to sequential
`v0.1.N` releases. Preserve exact-SHA verification, immutable tags/assets,
release reconciliation and existing native checks. Tool versions and their
enforcement sources remain defined beside the relevant tooling. Before pushing
a PR branch, run `just workflow-lint` on the committed head.

Local hooks provide fast feedback on the staged inputs they cover. Hosted
verification is authoritative for the complete exact candidate. Independent
review assesses semantics and risk that deterministic checks cannot prove; use
it when required by the owning Issue or applicable host risk policy. Hosted CI
is not independent review.

Apply the portable [engineering policy](plugins/rill/skills/rill/references/engineering.md)
for contract, defect, product craft and proportionate verification guidance.
Fix material defects; record significant limitations. Stop when acceptance is
satisfied rather than extending work for nonblocking polish.

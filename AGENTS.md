# Rill Agent Guide

Magpie is the canonical source for shared agent execution policy; host-specific
entry instructions live in the host adapter. This file contains only durable
Rill-specific requirements. The repository map and operation details live in
the [Agent Development Handbook](docs/agent-development.md),
[repository index](INDEX.md), and [CONTRIBUTING](.github/CONTRIBUTING.md).

## Product boundary and authority

Rill ships portable agent Skills through the Claude Code Release marketplace
and the OpenAI Workspace GitHub marketplace for Codex, plus the
`@rill/standard` package. It is not an agent runtime or documentation platform.
Do not add a custom runtime, registry, plugin manager, task database, parallel
tracker, or release platform without an approved and evidenced requirement.

Rill consumers use verified versioned release artifacts and their own project
sources. Consumer sessions must not read, clone, search, or depend on Rill's
development repository or checkout/cache. Rill maintenance and trusted release
provisioning are scoped exceptions. Verify actual native access boundaries where
relevant; prompts and installation caches do not prove isolation. Consuming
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

The Architect reviews integrated parent outcomes against the parent contract and
exact delivered version. Routine child delivery does not wait for parent review.
The Owner retains final product acceptance. Distinguish implementation,
verification, independent review, Architect acceptance and Owner acceptance.
Never simulate approval or self-approve a required independent review.

## Collaboration and safety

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

## Multi-agent delivery boundary

The foreground primary coordinator owns and is authorized to complete routine
child PR squash merges, release verification and cleanup. No per-child Architect
or Owner approval is required. Background implementers and reviewers return the
PR number, exact full head SHA, review evidence, findings and cleanup ownership;
they never merge. Preserve `--match-head-commit` so a moved branch cannot replace
the reviewed candidate. Use `gh pr merge <number> --squash --auto
--match-head-commit <sha>` so GitHub waits for required checks. If checks fail,
fix or rerun them; if GitHub rejects a merge, diagnose the actual policy or
permission boundary. Never bypass it or transfer the merge to a background agent.
Independent review required by the owning Issue or applicable host risk
policy must pass on the exact candidate with no unresolved material findings.
This delivery boundary does not require
per-child Architect approval; the Architect reviews integrated parent outcomes.

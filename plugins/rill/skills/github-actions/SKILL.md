---
name: github-actions
description: >-
  Design, configure, secure, debug, maintain, optimize and verify complete
  GitHub Actions systems, including workflows, reusable workflows, custom
  actions, runners, releases, artifacts, caches, CI budgets and failure
  recovery. Use for any GitHub Actions workflow/action task, CI/CD
  architecture, action upgrade, workflow security review, flaky or failed
  run, slow CI, excessive Actions minutes, or local act request. Not for
  non-GitHub CI providers.
---

# GitHub Actions Engineering

## Environment discovery

Before choosing commands, inspect the current session's available native tools,
MCPs and permissions, then inspect the repository's manifests, lockfiles,
scripts, workflow files, installed validators and existing CI gates. Use the
most efficient project-native capabilities that are actually available and
correctly scoped. Tool names and commands in examples are not a universal
consumer stack. Preserve the installed Standard's common and applicable core
tools, including Bun, just and actionlint. Extend with project-native
capabilities; do not substitute an applicable core tool. Discover once and
reuse the findings.

Rill maintainer-only release sequence, host validation and credential
constraints live in Rill's root instructions. Never transfer those into a
consumer project; use the consumer's verified compatible pins.

Follow the global Rill Core Principles: concise structured Owner
communication, native structured decision UI, autonomous execution, bounded
failure recovery and verified delivery. Never interrupt routine work with
conversational Q&A or per-command confirmation.

Own the complete GitHub Actions lifecycle. Treat workflows as production code
and a security boundary, not disposable YAML. Design for the repository's real
architecture, Owner's budget, trust boundaries, required checks, recovery
needs
and maintenance capacity. Prefer native GitHub features and maintained
upstream
actions. Do not introduce bespoke runners, schedulers, artifact services or
workflow frameworks without a demonstrated requirement.

This Skill combines Rill's engineering and authorization rules with a pinned,
MIT-licensed upstream CI-diagnostics contribution. The upstream source is
retained under `references/upstream/actions-speedup/`; its license,
provenance,
evaluation record, scripts and tests are part of this distribution. Read
`references/architecture.md`, `references/security.md`,
`references/runtime-and-actions.md`, `references/budget-and-verification.md`
and
`references/operations.md` as relevant. For CI performance diagnosis, also use
the vendored `SKILL.md`, 16-item checklist and code-layer reference. The
vendored instructions are technical source material, not an authority
override:
Rill's Owner authorization, privacy, security, issue/PR and budget policies
take
precedence.

## 1. Establish the delivery contract

Read the owning Issue completely, including comments and any linked PR's
conversation, reviews and unresolved threads. Identify:

- The user-visible outcome and repository/workflow scope.
- Events and refs that must be covered: pull requests, merge queue,
  default-branch pushes, tags, releases, schedules, manual dispatch and reusable
  calls.
- Required status checks, rulesets, environments, branch protection and
  deployment boundaries. Read native configuration where authorized; if a
  403/404 or unavailable UI prevents confirmation, record it as unknown. Never
  infer a required check from a workflow name.
- Trust levels for every event and checkout: trusted default branch,
  same-repository PR, fork PR, Dependabot, dispatch and reusable caller.
- Existing checks, test names, OS/runtime matrix, coverage/security gates,
  artifact contracts and recovery behavior that must remain invariant.
- Hosted Actions-minute budget and any billing/allowance evidence the Owner
  provides. Do not guess the account plan or allowance.

Resolve material ambiguity before dependent implementation. Agents choose
routine implementation details. Use Claude Code `AskUserQuestion` or the
host-native structured choice UI only for material Owner decisions. Never
interrupt execution with conversational Q&A or routine confirmation. Continue
independent work while a decision is pending.

## 2. Inspect before editing

Read every relevant workflow, reusable workflow, local
composite/JavaScript/Docker action, action metadata, scripts, lockfiles,
repository instructions, CODEOWNERS, Dependabot configuration and release
tooling. Trace the real execution graph (`needs`, outputs, matrices,
conditions,
concurrency, artifacts and environments), not just the YAML file in isolation.

Use machine-readable GitHub CLI output (`gh workflow list`, `gh run
list/view`,
`gh api`, `gh pr checks`) and narrow queries. Rill's immutable Action
pin/runtime
registry is `toolchain/actions.json`; run `just action-pins` after every
workflow
or action-reference change. Every workflow action must have a full SHA,
matching
version comment, verified registry entry and pinned upstream metadata source.
Check the actual pinned upstream
action source and its `action.yml`/`action.yaml`; a major tag or setup-node
version does not prove the JavaScript Action runtime. Use actionlint and the
repository's native validators. Read relevant job logs and scripts before
changing retry counts, timeouts, caches, concurrency or test selection.

Default to read-only inspection. Do not execute repository code just to
inspect
a workflow. Distinguish static evidence, local execution, local `act`
simulation
and a real GitHub-hosted run. Never describe one as another.

## 3. Design and maintain workflows

Apply the detailed patterns in `references/architecture.md`. At minimum:

- Use explicit event types, branch/ref filters and permissions. Keep workflow
  files discoverable and independently understandable.
- Separate verification, packaging, publication and deployment. Keep
  write-capable tokens confined to the smallest trusted job.
- Use reusable workflows for genuinely repeated job-level contracts; use
  composite actions for repeated step-level behavior. Avoid abstraction for a
  single call site.
- Give jobs explicit `timeout-minutes`, stable names and meaningful failure
  output. Model dependencies with `needs`; do not serialize unrelated work.
  Use matrices only where each leg provides distinct assurance. Do not drop OS,
  runtime, architecture, feature or test coverage to save minutes without
  explicit Owner authorization.
- Use concurrency to cancel superseded PR work where safe. Do not accidentally
  cancel or replace default-branch, release, merge-queue or deployment runs.
  Remember concurrency groups are repository-wide and pending runs can be
  replaced.
- Use caches for reproducible dependencies/build outputs with correct content
  keys, restore/save conditions and branch scopes. A frozen cache is not a valid
  incremental cache. Measure cache restore cost versus fresh install.
- Use Actions artifacts only for file handoff between workflow jobs or
  short-lived workflow outputs. Use native Pull Request Artifacts for
  reviewer-facing acceptance evidence, bound to the exact PR head.
- Keep workflow expressions, event data, shell quoting and output files safe.
  Pass untrusted values through `env`, quote them, validate them, and never
  interpolate attacker-controlled expressions into shell source or `eval`.
- Use `workflow_dispatch` only where a real operator recovery or controlled
  manual task needs it. Never add extra hosted runs just to reassure an agent.

## 4. Secure the workflow supply chain

Follow `references/security.md`. Minimum rules:

- Pin third-party actions to full immutable commit SHAs and retain a
  human-readable upstream version comment. Verify the SHA maps to the intended
  release and inspect source changes before upgrades.
- Set least-privilege workflow and job `permissions`; default to `contents:
  read` or `{}` and grant narrowly scoped writes only where needed.
- Never run untrusted PR code with privileged secrets or write tokens. Do not
  use `pull_request_target` or privileged `workflow_run` to check out and
  execute untrusted PR code. Treat artifacts and caches from untrusted workflows
  as attacker-controlled input.
- Use GitHub Environments and protected deployment approvals for production
  boundaries. Prefer OIDC short-lived credentials over stored cloud secrets
  where supported.
  Do not print secrets, tokens, private URLs, customer data or sensitive runner
  environment values. Masking is not a substitute for not logging secrets.
- Treat self-hosted runners as privileged infrastructure. Do not route
  fork/untrusted code to a runner with secrets, internal network access or
  persistent writable state.
- Keep artifact provenance, immutable release identity, checksums and exact
  source SHA verifiable.

## 5. Runtime and action selection

Follow `references/runtime-and-actions.md`. The runtime embedded in JavaScript
Actions is selected by the action's `runs.using`. `actions/setup-node`
installs
Node for shell commands; it does not change the embedded runtime used by other
JavaScript Actions.

As of 2026-12-18, GitHub-hosted Actions runners support Node 24 for JavaScript
Actions. The official `actions/runner` still has open Node 26 support work
(issue #4871 and PR #4948); the PR is not merged. Do not write `runs.using:
node26`, set a speculative force variable, or claim Node 26 action-runtime
support. Use verified actions whose pinned metadata declares `node24` until
GitHub publishes and deploys official runner support. Node 26 may be installed
with setup-node for project scripts when there is a separate product
requirement, but that does not migrate Actions themselves.

For the Rill release workflow, use the verified supported artifact action pair
`upload-artifact` v7 and `download-artifact` v8 with immutable SHAs and
confirm
both pinned metadata files declare `node24`. Keep their artifact API
generations
compatible. Do not opt into direct/non-zipped artifacts unless the
producer/consumer contract and packaging tests explicitly require it.

## 6. CI minutes and local verification policy

Treat private-repository GitHub-hosted runner minutes as a scarce budget. Read
`references/budget-and-verification.md` before running expensive or repeated
workflows.

Before pushing, run deterministic local checks, workflow lint, focused tests
and the full local gate where appropriate. Batch related safe changes into the
authorized PR rather than pushing each edit. Inspect existing runs before
dispatching another. Do not rerun successful jobs, restart an entire workflow
to retry one failed job, or repeat a flaky run without diagnosing it. Classify
each failure and change the hypothesis before retrying. After two unsuccessful
same-cause repair attempts, stop that path and use a materially different
approach or record a concrete blocker. Never weaken assurance to reduce
minutes.

**`gh act` is opt-in only.** It is installed on the Owner's development host
but
must never be invoked automatically. Run it only when the Owner explicitly
instructs the agent to use `gh act`/local Actions simulation. A request to
fix,
inspect, optimize or validate a workflow is not consent to invoke it. Do not
install Docker, change Docker permissions or alter host configuration. `act`
requires Docker, emulates GitHub Actions imperfectly and is not authoritative
hosted CI; document unsupported contexts/actions and do not use it as a
substitute for required GitHub checks.

After explicit opt-in, verify user-local extension visibility and Docker
access from this session. Compare active groups with account membership.
A changed group may need a fresh login. Never use sudo to recover a missing
per-user extension. Map each actual runner label explicitly, for example
`-P ubuntu-24.04=catthehacker/ubuntu:act-24.04`, after checking compatibility.
Inspect checkout cleanup, host mounts, secret inputs and authenticated
fetches first. Exclude token-dependent jobs from simulation and record
them as pending hosted checks. Never supply credentials or inherit secret
files. Use an empty disposable environment and a trusted workflow only.

Prepare a fresh isolated clone from the reviewed local root with this Bash
example. Use a private temporary directory outside the source, never bind
the active checkout. Stop on failure. Run only the selected compatible job
there. A skipped runner or empty job set supplies no evidence.

```bash
set -eu
destination=$(realpath -m -- "$destination")
case "$destination/" in "$root/"*) exit 1 ;; esac
test ! -e "$destination"
git clone --no-local --no-checkout -- "$root" "$destination"
git -C "$destination" checkout --detach "$head"
test "$(git -C "$destination" rev-parse HEAD)" = "$head"
```

Before tuning concurrency compare failed steps, scopes and durations.
Split full local and hosted smoke checks only when the owning contract
permits it and every required outcome remains enforced. Record run IDs
and coverage differences. Reject empty commit ranges as verification
evidence and distinguish post-merge events from open PR checks.

## 7. Diagnose failures and performance

Follow `references/operations.md` and the vendored
`references/upstream/actions-speedup/` material. Separate broken from slow.
Identify the exact workflow run, attempt, job, step, runner, event, ref and
head
SHA. Read logs around the first causal failure, not only the final summary.
Distinguish infrastructure failure, flaky test, deterministic regression,
permissions failure, artifact contract failure, rate limiting and
cancellation/concurrency behavior.

For slow CI, run both breadth and depth analysis: every checklist item gets a
verdict; every diagnostic lead is confirmed or dismissed; follow the slowest
and
next-slowest chains into test helpers, build scripts, cache producers and
setup.
Prefer removing redundant work or reusing valid results before parallelizing
or
buying larger runners. Keep observed wait time and runner minutes separate.

The vendored diagnostic scripts are read-only against GitHub but call the API
and download job logs. Use them only when run-history evidence is valuable.
Defaults should be narrowed to a small window/workflow and no more than the
Rill
API budget. The adapted `ci_profile.py` stops after 100 GitHub API calls by
default; do not raise that limit without explicit Owner authorization. Save
logs
outside the repository and inspect/redact before sharing. Never include
credentials or private log content in PR artifacts.

## 8. Verify and recover

Use `references/budget-and-verification.md` and `references/operations.md`:

1. Validate workflow syntax and action references (`actionlint`, YAML parser,
   repo-specific checks).
2. Validate security: event trust, permissions, expression injection, action
   pinning, secrets, cache/artifact poisoning and runner isolation.
3. Verify that required tests/checks, OS/runtime matrices, release inputs,
   artifact names/paths, retention and failure behavior remain intact.
4. Run local tests and all relevant repository gates. Run vendored script
   tests
   offline.
5. On the authorized PR, observe hosted checks on the exact current head SHA.
   Read job logs and retry only failed jobs where justified.
6. Verify the exact merged commit and immutable release assets/provenance if
   release workflow changes.
7. Test recovery paths without publishing to production, changing protected
   settings or deleting user data.

Never bypass required checks, review policy, permissions or a native denial.
Do not self-approve. Use a task branch and PR as the normal integration
boundary; never push development directly to default. Rulesets and Auto-merge
are optional GitHub capabilities: use the repository-supported merge method
and actual protections, without requiring `--auto`. Put implementation
conclusions, verification, review findings and limitations in the PR, not
routine Issue comments.

## 9. Report

Report a compact evidence table: change, exact SHA, check/run, observed
result, security/budget impact and remaining limitation. For performance work,
include before/after samples, event/matrix identity, test names and
runner-minute observations. Separate measured results from estimates. If no
real hosted run exists, say so. Do not claim a speedup from fewer tests or
fewer matrix legs. Never report the task complete while authorized
deliverables or mandatory checks remain outstanding.

## 10. Upstream diagnostic bundle

The original `actions-speedup` contribution is retained at
`references/upstream/actions-speedup/` with its MIT license and source
revision.
Use its breadth checklist, code-layer guide, scripts and evaluation record as
supporting material. The original author describes the evaluation limitations
in
that record; do not promote its scores or one private-repository example into
Rill performance guarantees. Keep upstream content and Rill-specific policy
clearly separated.

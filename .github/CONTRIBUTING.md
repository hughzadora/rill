# Contributing to Rill

This file holds the GitHub-facing operation steps for Rill. The durable rules
that govern them and the rebuild principles live in [AGENTS.md](../AGENTS.md).
The pragmatic defect and review policy lives in the portable
[engineering reference](../plugins/rill/skills/rill/references/engineering.md).
The repository map and working flow live in the
[Agent Development Handbook](../docs/agent-development.md).

## Where work comes from

GitHub Issues and Pull Requests have different jobs. An Issue is the
requirements and authorization record: why the work matters, relevant context,
required deliverables, constraints and observable acceptance. A Pull Request is
the change and delivery record: what changed, why the implementation was chosen,
actual verification, independent review, remaining limitations and recovery.
Link every delivery PR to its owning Issue. Do not copy implementation logs,
check transcripts or final code conclusions into the Issue.

Before starting or resuming work, read the complete Issue body and its comments,
then read the linked open PR body, conversation comments, review submissions and
unresolved review threads. Comments can contain later Owner decisions or scope
changes that supersede the body; reconcile the latest authoritative decision
before acting. Do not assume the Issue body alone or a PR summary contains the
whole current contract. If a comment changes durable scope or acceptance, update
the Issue body to the current five-element contract and leave the comment as the
historical decision record. Use Issue comments for material Owner decisions,
clarifications and blockers, not routine progress diaries. Put implementation
and delivery conclusions in the PR.

A parent Issue owns program-level outcomes and integrated acceptance. Each
child Issue owns one coherent delivery outcome. Completing a child, passing CI,
merging a PR or sending a progress update does not complete the parent. Use a
native Todo only when it materially helps manage live work; it is optional and
never a second source of truth.

## Issue contract

Use five core elements. Expand only the elements needed for the task's actual
risk and complexity; a small change can be concise. Do not add a mandatory
implementation plan, fixed path list, ordered edit sequence or generic checklist.

```markdown
# Goal

Describe the intended outcome and its value to the product.

## Context

Provide the relevant starting state, authoritative requirements, dependencies,
and known facts.

## Deliverables

Define the artifacts, capabilities, or observable behavior that must exist
when the task is complete.

## Constraints

Specify applicable contracts, compatibility requirements, authorization
boundaries, mandatory safeguards, and resource limits.

## Acceptance

Define observable success conditions and the evidence required to demonstrate
them. Include relevant positive, negative, failure, recovery and integration
cases. Specify exact commands or procedures only when needed for reproducibility.

Complete applicable review and authorized delivery. Report unresolved material
defects, blockers and verification limitations.
```

Issue comments are part of the requirements history and must be read before
execution. A material Owner decision in a comment is authoritative until the
Issue body is reconciled. Agents should update the body when the accepted scope
or acceptance changes, preserving the decision comment as history. Do not write
routine implementation progress or final delivery reports as Issue comments.

## Pull Request contract

A PR describes and proves the proposed change; it does not redefine the Issue.
Keep the PR body concise and useful to a reviewer. Include:

- **Summary:** what changed and why, linked to the owning Issue.
- **Implementation:** important design choices, affected contracts and migration
  behavior; omit routine file-by-file narration.
- **Verification:** actual commands or native checks, observed outcomes and
  relevant positive/negative/failure/recovery evidence. Identify an exact SHA
  only when external evidence must be bound to it. GitHub already displays
  hosted check status; do not duplicate check-name lists.
- **Review:** required independent review outcome and the candidate it actually
  reviewed. GitHub binds review submissions to commits; quote the SHA only when
  needed to clarify external review. Do not describe self-review or hosted CI
  as independent review.
- **Risks and recovery:** unresolved material limitations, compatibility impact
  and the supported recovery/revert path.

Put conclusions, actual verification, review findings and fixes in the PR body,
PR conversation or inline review threads. Keep substantive discussion attached
to the relevant code diff when possible. Read existing PR comments and review
threads before modifying or resolving them. Do not close review threads without
verifying the requested change on the current candidate.

## Set up a working checkout

Full verification targets Linux x86-64 with Git, Bash, jq, curl, tar, unzip
and sha256sum. Bun must match `.bun-version` exactly. For local `just` and `uv`,
use stable versions at or above the minimums in `toolchain/versions.json`.
CI and the example below install those exact versions. The example needs
Python and pip for bootstrap only:

```sh
set -euo pipefail
tools=$(mktemp -d)
python3 -m venv "$tools/venv"
. "$tools/venv/bin/activate"
python -m pip install "uv==$(jq -r .uv toolchain/versions.json)"
uv pip install "rust-just==$(jq -r .just toolchain/versions.json)"
bun_version=$(<.bun-version)
mkdir "$tools/download" "$tools/extracted"
base="https://github.com/oven-sh/bun/releases/download/bun-v${bun_version}"
curl -fsSL "$base/bun-linux-x64.zip" -o "$tools/download/bun-linux-x64.zip"
curl -fsSL "$base/SHASUMS256.txt" | grep -E '  bun-linux-x64[.]zip$' |
  (cd "$tools/download" && sha256sum -c -)
unzip "$tools/download/bun-linux-x64.zip" -d "$tools/extracted"
export PATH="$tools/extracted/bun-linux-x64:$PATH"
just install
just check
```

`just install` checks Bun, uv and just, performs a frozen Bun install
(including the guarded Lefthook installer) and installs managed Python.
`just check` resolves Python tools through uv on demand and release-binary
tools through checksum-pinned caches. `just toolchain` accepts a separate
platform suffix such as `uv 0.13.13 (x86_64-unknown-linux-gnu)`, but not a
prerelease or build identifier attached to the version. See the
[handbook](../docs/agent-development.md) for version sources and task boundaries.

## Branch and worktree lifecycle

1. Read the complete owning Issue body and comments, then the linked PR body,
   conversation, review submissions and unresolved review threads. Reconcile
   later Owner decisions before editing. Also check the latest `main` SHA,
   branch protections, CI status and worktree state.

2. Cut one focused branch from the latest `origin/main`:

   ```sh
   git fetch origin main
   git worktree add ../<scope>-wt -b feature/<scope> origin/main
   ```

3. Use the absolute task checkout for writes and Git operations. Verify its
   root and branch; record primary checkout HEAD, index and status before work.
   Never use ref-only updates to advance a checked-out branch.

4. Keep each change independently testable. Do not stack unmerged work on one
   branch, and do not widen scope past the owning issue. New work gets a new
   linked issue and a new branch.

## Commits

Follow Conventional Commits; `commitlint` enforces it on every commit. Put the
why in the subject when it is a breaking change, and put the why and the how in
the body:

```text
feat(scope): what changes

Why: why it was needed.
How: how it was implemented and verified.
```

## Run the repository checks

Use the local hooks and affected native checks for fast feedback. The pre-commit
hook checks staged Oxlint/Oxfmt inputs; commit-msg runs Commitlint; pre-push runs
repository-wide `just workflow-lint`. Run the relevant changed-source, type,
format and contract tests for the change. Full local `just check` remains
mandatory for gate, toolchain and release changes and integrated phase
acceptance. Hosted `verify` remains the authoritative complete check on the
exact candidate; CodeQL and Semgrep remain separate hosted security checks.
Hosted CI is not independent semantic review. The current staged Oxfmt glob does
not include `.cts`; hosted full verification covers those files. Do not claim
staged-format coverage for `.cts`. `just test` runs the test tier; `just evals`
is a separate model-backed suite requiring explicit budget and authorization.
A required failing gate blocks delivery.

When a gate needs to evolve, state the invariant it protects, reproduce both a
legitimate case it should accept and a violating case it must reject, then update
the native rule/configuration and both regression fixtures together. If a tool
changes, update its exact pin, lockfile, and checksums atomically. Run the full
clean verification and obtain independent review of the invariant, fixtures, and
resulting gate changes before delivery.

## Edit the README

`README.md` is authored directly. Keep its quick-start commands, badges and
links current with the repository.

Before pushing, fetch `origin/main`, commit the candidate and allow the native
pre-push hook to run `just workflow-lint`. Hosted CI runs the complete check on
the exact candidate; no local run substitutes for it.

## Protected Release publisher credential

The existing protected Release workflow remains the only publication path.
The isolated `publish` job reads repository Actions secret
`RILL_RELEASE_TOKEN` and passes it only to the release publisher. This is
required when a historical candidate changes `.github/workflows` relative to
the current default branch: GitHub requires `Contents: write` and
`Workflows: write`, which the built-in Actions `GITHUB_TOKEN` cannot receive.

The Owner must create a fine-grained personal access token restricted to
`hughzadora/rill`, with only `Contents: read and write` and
`Workflows: read and write`, then store it as the repository Actions secret
`RILL_RELEASE_TOKEN`. Do not use a classic broad PAT, create a GitHub App,
grant Ruleset bypass, broaden repository access, or publish manually. Agents
must never create, read, print or write the credential. If the secret is
missing, publication must fail closed.

## Pull requests and checks

Open a focused pull request into `main`, linked to its Issue. Follow the PR
contract above. The squash commit body must contain non-empty `Why:` and `How:`
sections and pass Commitlint before merge.

GitHub records the head SHA, hosted check results, review submissions and merge
commit. Do not transcribe those metadata into the PR body; state only the
verification conclusions and link any necessary detailed evidence. Quote an
actual command/result when a check could not run or the observed behavior is
material to review.

### Product acceptance evidence

An acceptance artifact shows what a user can observe on one exact commit: the
behavior, its failure path, and its recovery. Maintainer regression evidence
supports package correctness; it is not production acceptance. Production
evidence comes from an actual independent consuming-project agent delivery using
the verified release and that project's sources. Include the release identity,
consumed project revision, observable behavior and relevant failure/recovery
results, effective native access boundaries and their limits, and actual Owner
interventions when available and relevant to acceptance. Do not claim commercial
equivalence or economic benefit from maintainer tests or a synthetic consumer.
CI status is already on the pull request, so a transcription of check names
proves nothing. Show the command, its real exit code and redacted output when it
adds material evidence. Never put credentials, tokens, private paths, customer
data or other people's personal details in an artifact.

The first choice is native Pull Request Artifacts, a public preview enabled per
account in **Feature Preview → Pull Request Artifacts**. Publish a Markdown or
HTML artifact and bind it to the exact reviewed commit. The headless host uses
the `gh-pr-artifact` extension:

```sh
gh pr-artifact publish "$pr" evidence.md --commit "$head"
gh pr-artifact list "$pr" --json number,name,commitOid
# Read the returned numeric artifact number and verify its commit/body:
artifact_number=$(gh pr-artifact list "$pr" --json number,name,commitOid \
  --jq '.[] | select(.name == "evidence.md") | .number')
gh pr-artifact view "$pr" "$artifact_number" --json name,commitOid,body
```

Publishing an artifact with the same name creates a new version. Verify the
returned artifact's commit association and content; a successful publish alone
does not prove that the report describes the current candidate. The extension
supports Markdown attachments and self-contained HTML. An HTML artifact's type
cannot later be changed to Markdown or vice versa.

The equivalent REST write is available when the extension is unavailable:

```sh
gh api -X PUT "repos/$repo/pulls/$pr/artifacts/acceptance" \
  -H 'X-GitHub-Api-Version: 2026-03-10' \
  -f body="$(cat evidence.md)" -f commit_oid="$head"
```

Read artifacts back by their numeric artifact number, not by name. If the
account preview is disabled, enable it in **Profile → Feature preview → Pull
Request Artifacts → Enable**, then retry. If the preview or write capability is
unavailable, put the same Markdown evidence in a PR conversation comment. Keep
GitHub Actions workflow artifacts separate: those are temporary files passed
between workflow jobs, not reviewer-facing PR evidence. Do not store secrets,
private paths, customer data or credentials in either artifact type.
Owner visibility from any of these does not create an approval gate.

Write the squash body (`Why:` and `How:` sections) to a file and lint it as a
complete message before merging, because the merged body cannot be corrected
afterwards:

```sh
printf '%s\n\n' "<linted title>" | cat - squash-message.txt \
  | bun --bun run commitlint --edit /dev/stdin
```

The current `main` ruleset requires the `verify` and `analyze (javascript-typescript)`
status checks, requires zero approving reviews, admits squash merges only, blocks
non-fast-forward updates and has no bypass actors. The release-tag ruleset protects
published tags from update/deletion. GitHub auto-merge is enabled. The
zero-approval setting removes a formal GitHub approval dependency; it does not
waive independent review required by the owning Issue or applicable host risk
policy.
The owning Issue's latest Owner-authored body and comments determine issue-specific
review gates; GitHub rulesets govern hosted required checks and formal approvals
only. Apply all applicable gates. If they conflict or the review requirement is
unclear, stop and resolve the conflict before merge.
The Owner grants standing authorization for the foreground primary coordinator
to merge PRs without per-PR or per-merge confirmation. A background implementer
or reviewer returns the PR number, exact full head SHA, review evidence, findings,
and cleanup ownership to that coordinator; it never merges.
Once required checks pass on the exact candidate and any independent review
required by the owning Issue or applicable host risk policy is complete with no
unresolved material findings, the foreground coordinator queues the protected
squash merge through GitHub auto-merge:

```sh
gh pr merge <number> --squash --auto --match-head-commit <candidate sha> \
  --subject "<linted title>" --body-file squash-message.txt
```

`--match-head-commit` fails the merge if the branch moved after the candidate was
selected. `--auto` queues the merge while required checks are pending; do not poll
or ask the Owner to confirm. If a check fails, diagnose, fix and rerun it. If
GitHub rejects the merge, report the exact policy or permission rejection and do
not bypass branch protection. The repository already deletes the remote branch
on merge, so drop the local worktree and branch yourself afterwards.

GitHub's squash merge uses `COMMIT_MESSAGES`, so `--subject` sets the title and
`--body-file` carries the linted body. Verify the resulting commit message after
the merge. The Architect reviews the integrated `main` state once at the parent
gate, not each child issue. Before claiming parent delivery complete, reconcile
all required child issues and PRs, verify applicable releases and exact commit
identities, safely synchronize a clean primary checkout, remove only task-owned
landed branches/worktrees and temporary resources, and verify final repository
and workspace state. Complete any independent review required by the owning
Issue or applicable host risk policy.
The Architect reviews integrated parent delivery; the Owner retains product
acceptance. These are distinct from implementation and automated verification.
Routine PR merge is an agent delivery operation, not an Owner acceptance gate.
Keep the parent open for Architect review and Owner acceptance; delivery agents
do not close it.

## After merge

Clean up immediately, before starting the next issue. Compare primary checkout
HEAD, index and status with preflight. Preserve unexpected changes and diagnose
before proceeding. If clean, synchronize with a normal fast-forward merge from
fetched origin/main and verify the resulting tree and status. Do not move its
ref alone.

```sh
git worktree remove <path>   # the merged task's worktree
```

The merge is a squash commit, so the task branch is not an ancestor of `main`.
Remove the branch only after confirming the exact branch was landed and no
worktree still uses it. Never delete an unrelated or unmerged branch.

Begin the next issue from the fresh `main` tip, not from a stale branch.

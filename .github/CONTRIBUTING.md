# Contributing to Rill

This file holds the GitHub-facing operation steps for Rill. The durable rules
that govern them and the rebuild principles live in [AGENTS.md](../AGENTS.md).
The pragmatic defect and review policy lives in the portable
[engineering reference](../plugins/rill/skills/rill/references/engineering.md).
The repository map and working flow live in the
[Agent Development Handbook](../docs/agent-development.md).

## Where work comes from

GitHub issues own scope, decisions, acceptance, and evidence. The parent issue
owns program-level decisions and final acceptance; each child issue owns one
unit of scope and its observable acceptance criteria. The active development
session continues through all unblocked children, verification, delivery,
release, evidence and cleanup under that parent. Completing a child, passing CI,
merging a PR, or sending a progress update does not complete the parent delivery.
There is no other tracker.

While a child issue is in flight, keep one native Todo task for it in the
working session. The Todo shows live progress and never replaces the issue as
the record.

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

1. Read the owning issue completely and check the latest `main` SHA, branch
   protections, CI status, and worktree state before editing.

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

Local feedback, hosted verification and independent review answer different
questions, and none of them replaces another.

- Local hooks give fast staged feedback through the pre-commit hook's Oxlint
  and Oxfmt checks on staged files. The commit-msg hook runs commitlint on the
  message; the pre-push hook runs repository-wide `just workflow-lint`.
- Hosted verification is authoritative for the exact candidate. The hosted
  `verify` job runs the complete `just check` on the candidate and packages it.
  CodeQL and `semgrep-cloud-platform/scan` run as separate hosted checks, and
  `just check` also runs the full public and custom Semgrep scans. No local run
  substitutes for those exact-candidate results.
- Independent review judges what deterministic output cannot prove: whether the
  behavior, contracts and risk are right. A read-only reviewer that did not
  implement the candidate returns the reviewed SHA, its findings and its
  evidence. Hosted CI, a self-review, an Advisor review and an Owner comment
  are not an independent review.

Before pushing a PR branch, fetch `origin/main` and commit the changes, then
run the affected native checks and the matching contract tests locally:
changed sources need `just lint` and `just format-check`, changed types need
`just typecheck`, and a changed module needs its own
`bun test test/<file>.test.ts`. A full local `just check` stays mandatory for
gate, toolchain and release changes and for integrated phase acceptance,
because those changes can move a check the affected-input subset never reaches.

`just check` is the complete gate: it includes both strict host validations,
all workspace tests, full public and custom Semgrep scans and release guards.
Hosted CI runs that same command; it also checks PR messages with
`just commits <base-sha> <head-sha>`. Use `just test` for the test tier alone.
`just evals` runs the separate model-backed suite through the host's own
evaluator, so it needs a signed-in account and network access and is never part
of `check`. A failing gate blocks the change.

When a gate needs to evolve, state the invariant it protects, reproduce both a
legitimate case it should accept and a violating case it must reject, then update
the native rule/configuration and both regression fixtures together. If a tool
changes, update its exact pin, lockfile, and checksums atomically. Run the full
clean verification and obtain independent review of the invariant, fixtures, and
resulting gate changes before delivery.

## Edit the README

`README.md` is authored directly. Keep its quick-start commands, badges and
links current with the repository.

## Pull requests and checks

Open a focused pull request into `main`, linked to its issue. Record in the body:

- known exceptions and how to reproduce them,
- the recovery step if the change is reverted,
- a squash commit body with non-empty `Why:` and `How:` sections.

GitHub records the head SHA, every check result, and the merge commit on the
pull request, so do not transcribe them into the body. Quote a result only when
a check could not run and that limitation is the point of the PR.

### Product acceptance evidence

An acceptance artifact shows what a user can observe on one exact commit: the
behavior, its failure path, and its recovery. Maintainer regression evidence
supports package correctness; it is not production acceptance. Production
evidence comes from an actual independent consuming-project agent delivery using
the verified release and that project's sources. Record the release tag and
asset digests, installed version/path, consumed project SHA and PR, observable
behavior/failure/recovery, effective native access controls and their limits, and
actual Owner interventions. Do not claim commercial equivalence or economic
benefit from maintainer tests or a synthetic consumer. CI status is already on the
pull request, so a transcription of check names proves nothing. Show the command,
its real exit code, and redacted output. Never put credentials, tokens, private
paths, customer data, or other people's personal details in an artifact.

The first choice is native Pull Request Artifacts, a public preview enabled per
account in **Feature Preview → Pull Request Artifacts**. Bind the artifact to the
reviewed commit so it cannot describe a different candidate:

```sh
gh api -X PUT "repos/$repo/pulls/$pr/artifacts/acceptance" \
  -H 'X-GitHub-Api-Version: 2026-03-10' \
  -f body="$(cat evidence.md)" -f commit_oid="$head"
```

`body` is Markdown by default. An HTML artifact also needs
`-f type=embedded_html` on every write, and its type cannot change later. Read an
artifact back with `GET .../artifacts/{number}`: the API accepts the number only,
and a name returns 404, so a 404 on the name is not evidence the preview is off.
Check the path, the number, and the preview setting before concluding anything.

When the preview is unavailable, publish the same evidence as a Magpie artifact
through the Magpie artifact tool as the second choice. Such an artifact is
private to the machine that published it, so give its address to the Owner
directly instead of committing the loopback URL here, and attach the same
Markdown to the pull request for everyone else. This is a bridge, not a
replacement service: no custom artifact infrastructure is built here. Switch
back to native Pull Request Artifacts once the GitHub MCP server exposes
`pull_request_artifacts` and the account preview is confirmed; record the switch
on the owning issue. If both are unavailable, put the same Markdown in a pull
request comment.

Owner visibility from any of these does not create an approval gate.

Write the squash body (`Why:` and `How:` sections) to a file and lint it as a
complete message before merging, because the merged body cannot be corrected
afterwards:

```sh
printf '%s\n\n' "<linted title>" | cat - squash-message.txt \
  | bun --bun run commitlint --edit /dev/stdin
```

The required checks on `main` are `verify` and `analyze (javascript-typescript)`,
and the `main` ruleset admits squash merges only. The foreground primary
coordinator owns the merge. A background implementer or reviewer returns the PR
number, exact full head SHA, review evidence, findings, and cleanup ownership to
that coordinator; it does not merge or delegate around an actual denial. If no
authorized foreground coordinator is available or its merge is denied, retain the
reviewed PR and report the exact blocker. After an issue-required independent
review passes on the exact candidate with no unresolved material findings, the
foreground coordinator hands the merge to GitHub so it waits for required checks
instead of polling them by hand:

```sh
gh pr merge <number> --squash --auto --match-head-commit <candidate sha> \
  --subject "<linted title>" --body-file squash-message.txt
```

`--match-head-commit` fails the merge if the branch moved after the candidate was
selected. The
repository already deletes the remote branch on merge, so drop the local
worktree and branch yourself afterwards.

GitHub's squash merge uses `COMMIT_MESSAGES`, so `--subject` sets the title and
`--body-file` carries the linted body. Verify the resulting commit message after
the merge. The Architect reviews the integrated `main` state once at the parent
gate, not each child issue. Before claiming parent delivery complete, reconcile
all required child issues and PRs, verify applicable releases and exact commit
identities, safely synchronize a clean primary checkout, remove only task-owned
landed branches/worktrees and temporary resources, and verify final repository
and workspace state. Then obtain the mandatory native Advisor completion review.
Resolve blocking findings and repeat that review after material corrections.
Advisor review does not replace required checks, issue-specific review, Architect
parent acceptance, or Owner product acceptance. If Advisor is unavailable or
fails, report the blocker and do not claim completion. Keep the parent open for
Architect review and Owner acceptance; delivery agents do not close it.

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

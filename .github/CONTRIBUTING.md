# Contributing to Rill

This file holds the GitHub-facing operation steps for Rill. The durable rules
that govern them, the defect discipline, and the rebuild principles live in
[AGENTS.md](../AGENTS.md). The repository map and working flow live in the
[Agent Development Handbook](../docs/agent-development.md).

## Where work comes from

GitHub issues own scope, decisions, acceptance, and evidence. The parent issue
owns program-level decisions and final acceptance; each child issue owns one
unit of scope and its observable acceptance criteria. There is no other tracker.

While a child issue is in flight, keep one native Todo task for it in the
working session. The Todo shows live progress and never replaces the issue as
the record.

## Set up a working checkout

Full verification targets Linux x86-64 with Git, Bash, jq, curl, tar, unzip
and sha256sum. Install the exact bootstrap versions, not whatever happens to be
on PATH.
For example, with Python and pip available for bootstrap only:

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
tools through checksum-pinned caches. `just toolchain` requires the exact
pinned `uv` and `just` on PATH; install the bootstrap versions above. See the
[handbook](../docs/agent-development.md) for version sources and task boundaries.

## Branch and worktree lifecycle

1. Read the owning issue completely and check the latest `main` SHA, branch
   protections, CI status, and worktree state before editing.

2. Cut one focused branch from the latest `origin/main`:

   ```sh
   git fetch origin main
   git switch -c feature/<scope> origin/main
   ```

3. Use one linked worktree per concurrent task, so no two writers share a
   checkout:

   ```sh
   git fetch origin main
   git worktree add ../<scope>-wt -b feature/<scope> origin/main
   ```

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

Run `just check` before every pull request. It includes both strict host
validations, all workspace tests, full public and custom Semgrep scans and
release guards. CI runs the same command; it also checks
PR messages with `just commits <base-sha> <head-sha>`. Use `just test` for
the test tier alone. `just evals` runs the separate model-backed suite through
the host's own evaluator, so it needs a signed-in account and network access
and is never part of `check`. A failing gate blocks the change.

## Edit the README

`README.md` is authored directly. Keep its quick-start commands, badges and
links current with the repository.

Before pushing a PR branch, fetch `origin/main`, commit the changes, and run
`just workflow-lint` on Linux. Hosted CI runs the full check on the exact
candidate; no local run substitutes for it.

## Pull requests and checks

Open a focused pull request into `main`, linked to its issue. Record in the body:

- known exceptions and how to reproduce them,
- the recovery step if the change is reverted,
- a squash commit body with non-empty `Why:` and `How:` sections.

GitHub records the head SHA, every check result, and the merge commit on the
pull request, so do not transcribe them into the body. Quote a result only when
a check could not run and that limitation is the point of the PR.

### Product acceptance evidence

Pull Request Artifacts is a public preview, enabled per account in **Feature
Preview → Pull Request Artifacts**. Bind the artifact to the reviewed commit so
it cannot describe a different candidate:

```sh
gh api -X PUT "repos/$repo/pulls/$pr/artifacts/acceptance" \
  -H 'X-GitHub-Api-Version: 2026-03-10' \
  -f body="$(cat evidence.md)" -f commit_oid="$head"
```

The artifact is Markdown or HTML and appears on the pull request's **Artifacts**
tab. Keep it to observable results: the commit, the checks that ran, and what
they prove. Never put credentials, tokens, private paths, customer data, or
other people's personal details in an artifact. Owner visibility does not create
an approval gate.

If the preview is not enabled for the account, or the endpoint returns 404 or
403, record that limitation on the issue and put the same Markdown in a pull
request comment. Do not build a replacement artifact service.

Write the squash body (`Why:` and `How:` sections) to a file and lint it as a
complete message before merging, because the merged body cannot be corrected
afterwards:

```sh
printf '%s\n\n' "<linted title>" | cat - squash-message.txt \
  | bun --bun run commitlint --edit /dev/stdin
```

The required checks on `main` are `verify` and `analyze (javascript-typescript)`,
and the `main` ruleset admits squash merges only. After the independent `/advisor`
review is recorded, hand the merge to GitHub so it waits for the required checks
instead of polling them by hand:

```sh
gh pr merge <number> --squash --auto --match-head-commit <reviewed sha> \
  --subject "<linted title>" --body-file squash-message.txt
```

`--match-head-commit` fails the merge if the branch moved after review. The
repository already deletes the remote branch on merge, so drop the local
worktree and branch yourself afterwards.

GitHub's squash merge uses `COMMIT_MESSAGES`, so `--subject` sets the title and
`--body-file` carries the linted body. Verify the resulting commit message after
the merge. The Architect reviews the integrated `main` state once at the parent
gate, not each child issue.

## After merge

Clean up immediately, before starting the next issue:

```sh
git worktree remove <path>   # the merged task's worktree
```

The merge is a squash commit, so the task branch is not an ancestor of `main`.
Remove the branch only after confirming the exact branch was landed and no
worktree still uses it. Never delete an unrelated or unmerged branch.

Begin the next issue from the fresh `main` tip, not from a stale branch.

---
name: github-actions
description: Design, secure, debug and verify GitHub Actions workflows, reusable workflows, actions, runners, releases, artifacts, caches, failures and CI costs. Local act simulation requires explicit opt-in.
---

# GitHub Actions engineering

## Trace the contract before editing

Read the [engineering handbook](../rill/references/engineering.md), owning Issue, linked reviews, repository instructions, workflows, local actions, invoked scripts, release tooling and locks. Inspect actual permissions, required checks and environments when available. A denied lookup is unknown, not proof a protection is absent. Start read-only. Do not execute PR code just to inspect it.

Trace each relevant event to ref, checkout SHA, token, runner, jobs, dependencies, matrix, conditions, outputs, artifacts and consumers. Distinguish a PR head from a test merge, merge queue, default branch, tag, schedule, dispatch and reusable caller. Include forks and dependency bots. Identify required status names and which job actually exercises the contract. A skipped leg, empty range or wrong checkout cannot prove the candidate. Check that the workflow validates the approved target and current oracle rather than an obsolete contract or stale required-check name; a green workflow around the wrong contract is false confidence, and hosted success is not independent review or business acceptance.

## Design and secure

- Keep verification, packaging, publication and deployment separate. Reuse a workflow for a repeated job contract, a composite action for repeated steps. Parallelize independent jobs; use `needs` for real dependencies. Give each job a stable name, timeout and actionable failure. Before adding path filters, prove required checks still report and relevant changes are covered.
- Scope concurrency to the work it may replace. Superseded PR checks can be cancellable; do not discard a release, queued merge or migration. Give every matrix leg distinct coverage. Do not trade coverage for runner minutes.
- Default to read-only. Isolate untrusted code from secrets, trusted caches, persistent runners and write tokens. Never execute untrusted checkout or downloaded code in a privileged `pull_request_target` or `workflow_run` job. Pass event data as data via environment variables, validate and quote it, never splice it into shell source. Limit reusable workflow inputs, inherited secrets and output propagation.
- Check a third-party action's full SHA against the intended upstream release, review changes and keep a readable version comment. Inspect pinned `action.yml` or `action.yaml`, including `runs.using`, nested actions and post steps. An installed project runtime does not select the embedded action runtime. Check runner and artifact producer/consumer compatibility before upgrading.
- Keep caches reproducible and separate trusted writers. Verify keys include relevant platform, tool and lock inputs. Treat restored content as untrusted at a privilege boundary. Pass artifacts by trusted source run and digest, not a convenient filename or latest branch. Check retention, contents, provenance and redaction. Keep credentials out of arguments, logs, caches and artifacts. Use protected environments and short-lived identity for authorized publication.

## Isolate the first failure

Identify run, attempt, event, SHA, job, runner and step. Compare the first divergent log entry with a comparable successful run, including setup and post steps. Separate an upstream failure from cancelled dependents. Trace through reusable calls to the actual command.

- **Wrong or absent check:** compare event, filters, required context, conditional dependencies and checkout. Verify both intended trigger and excluded event.
- **Permission or artifact failure:** check caller and callee grants, event trust, producer result, path, retention and digest. Never broaden permissions to test a guess.
- **Deterministic regression:** reproduce the failing command on the same input and runtime. Add the smallest failing case; fix the first wrong decision and rerun it.
- **Intermittent failure:** compare failed attempts by runner, timing, rate limits, shared state, cache and resource pressure. Retry only the affected authorized job with new evidence. Apply the handbook's stop rule.

## Diagnose cost and latency

Use native job timings and narrowly scoped, redacted logs. Choose runs with comparable event, workload, runner, matrix and cache state. Separate queue time, elapsed critical path and summed runner time; consult actual billing before claiming savings.

1. Check breadth: triggers, duplicate runs, cancellation, job dependencies, matrix fan-out, runner provisioning, checkout history, runtime setup, dependency resolution, cache restore/save, generation, builds, tests, analysis, artifact transfer and teardown. Mark missing evidence, not guessed savings.
2. Follow the longest and next-longest chains into code. For example, a fast dependency restore followed by a slow install may mean the job caches downloads but repeats compilation. Inspect actual cache keys, lock changes, lifecycle scripts and compiler outputs. For tests, separate discovery, per-suite setup, fixtures and individual execution. Confirm or reject each hypothesis with a focused measurement.
3. Remove redundant work first. Compare equivalent cold and warm runs, change one input to prove invalidation and check that every original test and required status still runs. Report elapsed time and minutes separately. More concurrency may cost more without shortening the critical path.

## Verify and recover

Use native syntax and workflow security checks plus the affected project gates. Test valid and invalid inputs, untrusted-event restrictions, failed prerequisites, cancellation and recovery. Confirm hosted results for the correct SHA where authorized. For delivery changes verify artifact names, checksums, retention and rollback without live publication. Preserve the previous trusted workflow for a protected correction.

Local `act` simulation requires an explicit request. Check the supported runner mappings and mounts first; use only trusted jobs in disposable isolation, without secrets or inherited credentials. Do not install a daemon, change permissions or run privileged jobs. Report unsupported steps separately. Simulation, static checks and hosted results are different evidence.

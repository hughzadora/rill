# Actions-minute budget and verification strategy

## Budget model

GitHub-hosted runner minutes are a finite monthly allowance for private
repositories and may incur overage depending on the Owner's plan and billing
settings. Do not assume a monthly allowance, multiplier or remaining balance.
Read actual billing/usage UI when accessible, or ask the Owner to supply the
current figure. Public repository standard hosted-runner use may have different
billing treatment; verify current GitHub policy rather than generalizing.

Record separately:

- workflow runs and attempts;
- job durations and runner labels/OS multipliers;
- observed runner minutes (sum of job durations, not necessarily the invoice);
- estimated billable minutes after plan multipliers;
- cancellations, retries and failed attempts;
- the monthly allowance/remaining budget only when directly observed.

## Default spend-saving behavior

1. Inspect existing checks/runs before triggering another.
2. Run deterministic local checks first: formatting, lint, typecheck, unit
   tests, package validation, actionlint and workflow security scans.
3. Batch changes into one task branch/PR. Avoid push-per-file or commit churn
   that triggers repeated full workflows.
4. Keep PR CI focused on required checks, but never remove tests, matrix legs,
   coverage or security gates just to save minutes.
5. Use concurrency to cancel only superseded PR candidates when safe. Preserve
   default-branch, merge-queue, release and deployment runs.
6. Avoid unnecessary `workflow_dispatch`, scheduled duplicates, full reruns and
   retries. Diagnose first; rerun only failed jobs after a fix where supported.
7. Do not run parallel redundant workflows for the same candidate. Observe the
   existing run to completion before deciding a rerun is needed.
8. Prefer Linux for OS-independent checks where behavior is identical. Keep
   required OS/runtime matrix legs.
9. Cache dependencies/build outputs only when restore is cheaper than rebuilding
   and the key tracks all inputs. Remove ineffective caches rather than
   retaining cache setup overhead.
10. Report estimated savings separately from measured savings. A local test or
    `act` run does not establish hosted runner minutes saved.

## Local gates

Use the project's documented local entry point (`just check`, `make check`,
etc.) and narrow fast checks for changed files. Do not replace mandatory hosted
checks. Static validation and unit tests can catch many defects without
consuming hosted minutes. For Rill, `just check` is the canonical local full
gate and actionlint is included in the repository workflow checks.

## `act` policy

`gh act` runs workflows locally through Docker. It consumes local CPU, memory,
disk and network, not GitHub-hosted runner minutes, but it is not a faithful
hosted-runner substitute. Differences include runner images, GitHub context,
permissions/tokens, services, artifacts, cache behavior, network, hosted-only
actions and platform availability. Do not infer a green hosted check from a
green `act` run.

For Rill, `gh act` is installed but strictly opt-in. Invoke only when the Owner
explicitly requests local `gh act` simulation. Never invoke automatically as
part of normal validation, workflow creation, CI debugging or optimization. Do
not install Docker or change host permissions. If the Owner explicitly requests
it, select a narrow workflow/job/event and test fixture, explain unsupported
behavior, and avoid secrets or production contexts.

## Hosted verification

Use the existing PR-triggered checks once per meaningful candidate. Confirm the
exact PR head SHA and check suite. If a job fails, read its logs and determine
whether the failure is deterministic or transient. After correcting the cause,
rerun only the failed job where the workflow and GitHub support it; do not rerun
successful jobs. If GitHub does not allow the narrow retry, report the exact
limitation and avoid repeated attempts. Never bypass required checks.

## Performance claims

Compare equivalent event types, branches, matrix legs, test names, cache states
and outcomes. Report wall-clock wait separately from sum of runner minutes.
Three runs are only first observations; stable claims need enough samples after
caches warm. Record failed and retried runs rather than silently excluding them.
Never claim speedup if the change ran fewer tests or reduced the matrix.

# GitHub Actions architecture reference

## Workflow topology

Model the workflow as a directed acyclic graph of jobs. Each job should have one
coherent responsibility, explicit dependencies, bounded runtime, and a clear
output contract. Split verification from release packaging and publication so an
untrusted PR cannot inherit publishing credentials. Keep release and deployment
jobs on trusted refs and verify the exact source SHA they consume.

Prefer one workflow per distinct lifecycle (PR verification, default-branch
verification, release reconciliation, scheduled maintenance) when trigger
semantics and permissions differ. Avoid duplicated near-identical YAML: use a
reusable workflow when multiple callers share the same job contract, and a
composite action when callers share only a step sequence. Reusable workflows can
define their own permissions, secrets and typed inputs; callers should pass only
what is required. Do not turn every repeated shell command into an action.

## Events and refs

- `pull_request`: normal PR validation. Fork PR tokens are read-only by default;
  never assume secrets are available.
- `merge_group`: add when a merge queue must run the same required gates against
  its synthetic merge candidate.
- `push`: validate trusted branch/tag updates. Ensure required default-branch
  checks cannot be bypassed by trigger filters.
- `workflow_dispatch`: explicit operational recovery or deliberate manual work;
  validate inputs and refs.
- `workflow_call`: reusable workflow entry; validate inputs and caller trust.
- `schedule`: UTC cron on the default branch; do not use it as a substitute for
  required pre-merge checks.
- `workflow_run`: privileged follow-up only when the upstream workflow and
  artifact provenance are trusted. Never download and execute an artifact
  produced by an untrusted PR with elevated permissions.

A workflow-level `paths` or `paths-ignore` filter can leave required checks
permanently pending. Prefer always-triggered workflows with an explicit final
gate that accounts for skipped jobs, failures, cancellations and `merge_group`.
Before filtering, trace whether tests, fixtures, generated files or code
generation read the supposedly irrelevant paths.

## Expressions and shell

GitHub expressions are evaluated before shell execution. Do not interpolate
untrusted `${{ github.event.* }}`, titles, branch names or PR text directly into
`run:`. Pass values through `env:`, quote them, validate their expected shape
and use `--` before path/argument operands. Never use `eval`. Treat workflow
outputs, artifacts, caches and job summaries as untrusted unless their producer
and provenance are verified.

Use explicit `shell:` where cross-platform behavior matters. Prefer Bash with
`set -euo pipefail` for multi-line Linux scripts. Avoid shell interpolation of
secrets into command arguments where process listings or logs could expose them.
Do not print complete environment dumps.

## Permissions, outputs and dependencies

Set workflow-level `permissions: {}` or the minimum read scope. Add job-level
permissions only where required. Prefer passing non-sensitive outputs via job
outputs and `needs`; do not pass credentials as outputs. Validate outputs before
using them in a later job. A job with no dependency edge may run concurrently;
do not add unnecessary `needs` that serializes work.

## Concurrency

Use unique group names per workflow to avoid cross-workflow collisions. Cancel
superseded PR runs only when the newer run fully replaces the older candidate.
Do not cancel release publication, deployment, merge-queue or default-branch
verification runs merely to save minutes. Remember GitHub retains at most one
pending run in a concurrency group and a newer pending run can replace it even
when `cancel-in-progress` is false. Re-check current GitHub concurrency
documentation before relying on queue semantics.

## Matrices

Use `include`/`exclude` deliberately and name each leg so failures identify
OS/runtime/architecture. Set `fail-fast: false` when collecting independent
failure evidence is valuable. Preserve the complete required test set. Sharding
is acceptable only when the union of shards runs exactly the original test names
with equivalent environment, setup and assertions. Account for repeated setup
and increased runner minutes. Update required-check contracts when names change;
do not leave branch protection waiting on a removed status.

## Caches

Cache only reproducible, non-sensitive derived data. Keys must include every
input that changes the cached content: OS, architecture, runtime/tool version,
lockfile/config hashes and relevant feature flags. Restore keys should be scoped
and ordered from most specific to least specific. Never cache credentials,
secrets, private build outputs that cross trust boundaries or writable state
shared with untrusted PRs. Know whether the action saves only on successful
jobs. A static key for changing build output is frozen; a lockfile-keyed
dependency cache can be correct. Measure restore/save time against fresh
install.

## Artifacts

Actions artifacts transfer files between jobs and preserve temporary run output.
Use explicit names, paths, retention and `if-no-files-found: error` where
missing output invalidates delivery. Matrix jobs need unique artifact names;
downloading multiple artifacts into one directory requires deliberate merge
semantics. Verify digest/checksum and provenance before using artifacts. Native
Pull Request Artifacts are separate and are the preferred reviewer-facing
evidence channel for one exact PR head SHA.

## Runners and containers

Choose OS/architecture based on actual product compatibility, not habit. Move
OS-independent lint/type checks to Linux when equivalent. Hosted runner labels
change over time; pin exact runner images only when reproducibility needs it and
the maintenance cost is justified. Containers should use maintained immutable
image references and least privilege. Do not expose Docker socket or privileged
containers to untrusted code. Self-hosted runners need ephemeral isolation,
restricted network/credentials and clean state; never route fork code to
privileged persistent runners.

## Timeouts and retries

Set a job timeout based on observed p95 plus bounded headroom. Retries are for
transient infrastructure failures with a narrow condition and bounded attempts;
do not blindly retry tests or mask deterministic failures. A retry must preserve
original failure logs and be reported. Do not rerun successful jobs or whole
workflows to repeat one failed job.

## Workflow naming and outputs

Use stable workflow/job names because branch protection and dashboards depend on
them. Group logs with clear step names. Upload test reports, coverage and
diagnostic artifacts only when useful and with short retention. Summaries should
report counts, paths and sanitized conclusions, not credentials or private data.

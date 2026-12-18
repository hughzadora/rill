# GitHub Actions operations, debugging and recovery

## Failed workflow triage

1. Identify repository, workflow ID/file, run ID, attempt, event, branch/ref and
   exact head SHA.
2. List jobs and steps. Find the earliest causal failure; later failures may be
   cascading cancellations.
3. Read the full relevant log segment and inspect the corresponding
   workflow/action/script. Preserve the original failing log before retry.
4. Classify: code/test regression, workflow syntax/validation,
   permission/authorization, runner image/toolchain, network/dependency, cache,
   artifact contract, concurrency/cancellation, rate limit, external service or
   GitHub incident.
5. Check whether a retry is justified. A deterministic failure needs a fix, not
   a retry. A transient service/rate-limit failure may justify one bounded
   retry.
6. Apply the smallest safe fix and rerun only failed jobs when possible. Keep
   the same required check contract and candidate identity.
7. Record actual result, limitations and recovery in the PR.

## CLI patterns

Prefer machine-readable output and narrow API calls:

```sh
gh workflow list --json id,name,state,path
gh run list --workflow ci.yml --limit 10 --json databaseId,headSha,event,status,conclusion,createdAt,updatedAt
gh run view <run-id> --json jobs,headSha,event,conclusion
# For one failed job, inspect logs and retry only that job if justified.
gh run view <run-id> --log-failed
gh run rerun <run-id> --failed
```

Confirm the current `gh` version supports the chosen flags. Use `gh api` GET for
details not exposed by CLI. Avoid broad repository scans and repeated polling.
Do not issue write operations merely to inspect a workflow.

## Common failure classes

- **No run for a commit:** check event triggers, branch/path filters,
  default-branch push coverage and workflow enablement.
- **Cancelled with no jobs:** inspect concurrency groups; pending runs can be
  replaced.
- **Queued jobs:** inspect account concurrency limits, runner labels,
  larger-runner access and `needs` chains. Do not assume a runner outage.
- **Cache misses:** inspect key, restore keys, branch scope, path and save
  condition. Do not make a cache key static to force hits.
- **Artifact missing:** inspect upload step outcome, name uniqueness, path
  globs, `if-no-files-found`, retention, job dependencies and download pattern.
- **Artifact digest mismatch:** stop consumption, preserve producer identity and
  inspect the exact uploaded/downloaded digest. Never disable integrity checks
  merely to pass.
- **Permissions denied:** inspect token scopes and event type. Do not add broad
  write permissions to the whole workflow.
- **Fork PR secret unavailable:** expected by default. Redesign to keep
  untrusted validation unprivileged; do not route around the boundary.
- **Flaky tests:** inspect timing, shared state, service readiness, test
  isolation, retries and runner differences. Do not merely increase
  sleeps/timeouts until green.
- **Slow test step:** trace test timings into shared helpers, setup, fixtures,
  generated output and build scripts. Read the slowest and next-slowest chain.
- **Rate limit:** stop repeated API calls, use cached/narrow reads and retry
  only after the reset/backoff window.

## Release and deployment recovery

Treat release workflows as immutable provenance pipelines. Reconcile the
verified default-branch history, package exact commit content, verify checksums
and attestations, and publish only from the trusted release job. If staging
fails, preserve the candidate and logs; fix and retry only the failed stage.
Never rebuild from a different commit under the same version or overwrite an
immutable release. Production deployment/migration remains an Owner
authorization boundary.

## Incident reporting

Report exact run/attempt/job IDs, event, ref, head SHA, first causal error, root
cause, corrective change, retry scope, actual result and remaining uncertainty.
Redact credentials, tokens, customer data, private host paths and unrelated
personal information.

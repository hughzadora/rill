---
name: github-actions
description: Design, secure, diagnose and verify GitHub Actions workflows, actions, runners, caches, failures and CI costs.
---

# GitHub Actions

1. Inspect triggers, trust boundaries, required check names, checkout SHA, runner, permissions, timeouts, concurrency and the repository's actual verification commands. Preserve required contexts and the candidate under test.
2. Pin third-party actions to reviewed commits. Minimize token access, isolate untrusted contributions from privileged jobs and keep secrets out of arguments, logs, caches and artifacts. Check expression interpolation, artifact provenance and cache writers.
3. Diagnose a failed run from its first relevant error. For slow CI compare similar runs, separating queue time, setup, cache misses and the critical path. Trace the slowest step to project code before proposing parallelism. Measure wall time and billed minutes separately.
4. Run native workflow lint, security checks and affected project gates. Use local `act` simulation only on explicit request. Confirm hosted results against the exact candidate when authorized. Report gaps, recovery and any cost increase requiring approval.

# Rill Production Control Metrics

Rill uses metrics to make delivery observable. Metrics do not replace hard
quality gates and do not turn speed into permission to weaken correctness.

## Control classes

| Class            | Meaning                                                                     | Owner                                   |
| ---------------- | --------------------------------------------------------------------------- | --------------------------------------- |
| Rill-mandatory   | Required in every Rill-driven delivery when observable                      | Rill Standard and consumer-native gates |
| Upstream-native  | Enforced by GitHub, Claude Code, Git hooks, CI or another maintained host   | Upstream platform                       |
| Agent-autonomous | Routine optimization inside the mandatory floor                             | Delivery agent                          |
| Owner-boundary   | Requires Owner intent, budget, exceptional risk or live-operation authority | Owner                                   |

## Full development chain metrics

| Stage          | Metric                 | Definition                                                                      | Class                          | Minimum evidence          |
| -------------- | ---------------------- | ------------------------------------------------------------------------------- | ------------------------------ | ------------------------- |
| Intake         | Scope completeness     | Required Goal, Context, Deliverables, Constraints and Acceptance fields present | Rill-mandatory                 | Issue body                |
| Intake         | Authorization clarity  | Product, risk, live-operation and budget boundaries identified                  | Rill-mandatory                 | Issue and comments        |
| Research       | Evidence freshness     | External claims tied to current authoritative sources                           | Rill-mandatory                 | Source record             |
| Design         | Decision count         | Material unresolved decisions before implementation                             | Agent-autonomous               | Decision record           |
| Design         | Contract coverage      | User-visible and failure contracts mapped to implementation                     | Rill-mandatory                 | Plan or Issue             |
| Implementation | Accepted feature count | Features delivered and accepted against the owning scope                        | Rill-mandatory                 | PR evidence               |
| Implementation | Rework count           | Material correction cycles after a failed assumption or review                  | Rill-mandatory                 | Commit and review history |
| Verification   | Required check ratio   | Passed / required checks, with failed and skipped counts                        | Rill-mandatory                 | Exact-SHA gate record     |
| Verification   | Mutation coverage      | Important gates demonstrated to fail when protection is removed                 | Agent-autonomous when valuable | Mutation result           |
| Verification   | Acceptance coverage    | PASS applicable outcomes / applicable outcomes                                  | Rill-mandatory                 | Standard evidence matrix  |
| Review         | Material findings      | Findings requiring code, contract or evidence changes                           | Rill-mandatory                 | Review record             |
| Review         | Review rework          | Material findings fixed before landing                                          | Rill-mandatory                 | Exact-SHA review chain    |
| Delivery       | Usable delivery time   | Authorization start to first verified usable candidate                          | Rill-mandatory                 | Delivery record           |
| Delivery       | Owner interventions    | Corrective or supervisory interventions after authorization                     | Rill-mandatory                 | Session and Issue record  |
| Delivery       | Retry count            | Retries after classified failures and changed hypotheses                        | Rill-mandatory                 | Failure record            |
| Delivery       | Accepted feature cost  | Actual attributable model or compute spend                                      | Rill-mandatory when available  | Provider record           |
| Release        | Candidate identity     | Exact SHA, version, tag, artifact and provenance agree                          | Rill-mandatory                 | Release evidence          |
| Recovery       | Recovery success       | Compensation, rollback or restore completes without data loss                   | Rill-mandatory when relevant   | Recovery test             |
| Operations     | Maintenance burden     | Low, medium, high or unknown with reasons                                       | Rill-mandatory                 | Acceptance record         |

## Rill controls versus upstream controls

| Control          | Rill distributes                                          | Upstream enforces                       | Agent may choose                      |
| ---------------- | --------------------------------------------------------- | --------------------------------------- | ------------------------------------- |
| Commit format    | Conventional Commits plus non-empty Why/How policy        | Commitlint, hook and CI execution       | Hook runner wiring                    |
| Documentation    | README, INDEX, authority map, mirrors and format contract | Markdown formatter, link checker and CI | Tool choice and section ordering      |
| Code format      | Required outcome and exact-candidate evidence             | Project formatter and CI                | Formatter configuration within policy |
| Quality checks   | Mandatory outcome categories                              | Native project commands and hosted CI   | Tool selection and check batching     |
| Git lifecycle    | Task branch, PR, exact SHA and recovery rules             | Git/GitHub protections                  | Branch naming and local workflow      |
| Permissions      | Owner boundaries and no bypass                            | Claude, OS and GitHub permissions       | Routine authorized operations         |
| Delivery metrics | Definitions and honest records                            | Native logs, GitHub and provider data   | Collection method and aggregation     |

## Freedom boundary

Agents may choose architecture, file layout, test design, command batching,
model or agent topology, cache usage, optional review depth and implementation
details when the choice stays inside the declared contract and passes the
required gates.

Agents may not choose to remove or weaken commit policy, documentation
structure, formatting checks, exact-candidate identity, security/privacy tests,
recovery evidence, required review or Owner authorization boundaries.

Unknown values must remain `unknown`. They must not be converted into zero,
PASS or an inferred estimate.

## Consumer record

Consumers should record the metrics in their own PR or acceptance artifact using
`DeliveryMetricsSchema`. Rill does not create a second tracker or telemetry
system. The record remains bound to the exact candidate and the consumer's
native evidence sources.

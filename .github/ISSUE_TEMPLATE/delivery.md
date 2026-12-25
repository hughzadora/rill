---
name: Delivery issue
about: Define an outcome and its observable acceptance.
labels: []
assignees: []
---

# Goal

Describe the intended outcome and its value to the product. For a small bounded change, a clear goal and an observable check are enough; omit empty sections. For an experiment, name the quick go/no-go condition. Use additional fields below only when the scope or risk warrants them.

## Context

Identify the user, current journey, evidence from the project and relevant precedent.
Distinguish facts from inferred intent, proposed defaults and open material decisions.

## Scope and design

Record agreed behavior, non-goals and unacceptable outcomes. Compare viable approaches,
trade-offs and the selected design. Name boundaries, interfaces, dependencies, data owners
and decisions left to the builder. Distinguish proposed from approved scope.

## Deliverables

Define the artifacts, capabilities, or observable behavior that must exist
when the task is complete.

## Constraints

Specify applicable contracts, compatibility requirements, authorization
boundaries, mandatory safeguards, and resource limits.

## Acceptance

Define observable success conditions and the evidence required to demonstrate
them. Include relevant positive, negative, failure, recovery, and integration
cases. Specify exact commands or procedures only when necessary for
reproducibility.

## Recovery

Identify stop conditions, a safe fallback, and how to verify restored behavior.
Separate data restoration from code rollback. Put actual results in the PR.

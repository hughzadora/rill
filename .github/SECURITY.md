# Security Policy

## Reporting a vulnerability

Use [GitHub private vulnerability reporting](https://github.com/hughzadora/rill/security/advisories/new). Include the affected commit or release, reproduction steps, and impact. Do not disclose credentials, customer data, sensitive internal paths, or exploitable details in a public issue.

## Scope and trust

The current Rill repository contains engineering guidance and native reference configuration, not a service, agent runtime, permission engine, or executable evidence contract. The model host, GitHub and each consuming project own their permissions and execution. Read and review upstream Skills and native configuration before adoption; an instruction or passing check is not authorization.

Reference checks use pinned tools and locked dependencies. They run with least-privilege repository permissions. Gitleaks output must be redacted. Keep private repository, production and customer material out of public logs, artifacts, screenshots, badges and issue records. Use separate, explicitly authorized environments for deployments and sensitive operations.

Report vulnerabilities in the relevant upstream tool to its maintainer. The historical [v0.1.45](https://github.com/hughzadora/rill/releases/tag/v0.1.45) package and plugin have their versioned [historical scope](https://github.com/hughzadora/rill/blob/v0.1.45/.github/SECURITY.md). Historical assets remain immutable; this repository's new reference does not silently upgrade consumers or guarantee marketplace synchronization compatibility.

## Recovery

Correct issues through a verified PR. Preserve the published historical fallback and do not reset protected branches or bypass required checks. For an affected consumer, revert its own native configuration to the last known good commit through its own authorized delivery path.

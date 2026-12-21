# Rill Engineering Standard

Rill Standard defines mandatory engineering outcomes for every Rill-driven
consumer and rebuild. It does not mandate one
language, framework, runtime, package manager, CLI, test runner, schema
library,
CI provider or fixed list of binaries.

Every Rill-driven consumer must preserve the same quality floor. The consumer
owns its architecture, UX, configuration, toolchain and lifecycle. The agent
must discover the actual project and host environment, then select mature,
maintained and already-configured capabilities that efficiently enforce the
required outcomes.

## Mandatory outcomes

| Outcome                     | Required result                                                                                                                          | Applicability                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Product correctness         | Implemented behavior matches the authorized intent and observable acceptance criteria.                                                   | Every product/change.                                                          |
| Code quality                | Relevant formatting, lint, type/static analysis and maintainability defects are detected before delivery.                                | Every code-bearing project; select checks appropriate to its stack.            |
| Testing                     | Relevant behavior, regression, invalid input and integration paths are tested; failures are investigated rather than hidden.             | Every behavior change; test depth scales with risk.                            |
| Security                    | Authentication, authorization, dependencies, secrets, supply chain and trust boundaries are protected.                                   | Every project; depth scales with exposure and risk.                            |
| Privacy                     | Personal, customer, employer and confidential data are collected, processed, stored and disclosed only within the authorized boundary.   | Every project that handles data; document non-applicability where appropriate. |
| Reliability and recovery    | Errors, interruption, retries, idempotence, backup, restore, migration and rollback behave predictably where relevant.                   | Every stateful, networked or operationally consequential product.              |
| Accessibility and usability | Relevant user journeys are accessible, understandable and usable, including keyboard, focus, labels, contrast and reduced motion for UI. | UI and user-facing interfaces; non-UI projects document applicability.         |
| Compatibility and migration | Supported platforms, public interfaces, data formats, upgrades and breaking changes are verified or explicitly migrated.                 | Projects with consumers, public contracts or persisted data.                   |
| Delivery integrity          | Exact candidate identity, version, provenance, artifacts, release checks and task records are accurate and recoverable.                  | Every GitHub-backed or versioned delivery; adapt to local-only repositories.   |

A project may mark an outcome not applicable only with a reason grounded in
its actual scope. Every applicable outcome must be mapped to a native
enforcement mechanism and evidence source. A blocked or unverified outcome is
not a pass and cannot be used for acceptance or publication. Cosmetic defects
that do not violate a required outcome are nonblocking.

## Environment and tool discovery

Before choosing tools, the agent inspects only the evidence relevant to the
task:

Current host capabilities and permissions, including available native
tools,
MCPs, shell commands and browser/desktop capabilities.
Project manifests, lockfiles, language/build configuration, package
scripts,
existing tests, lint/type/security configuration and Git hooks.

3. CI workflows, release configuration, repository protections and existing
   quality gates.

4. Existing local tool installations and supported versions when needed to run
   a relevant check.

The agent then maps each applicable outcome to the project's actual
mechanisms.
Use configured capabilities when they materially improve speed, precision or
reliability. Prefer existing native and upstream solutions. Do not install a
second tool that duplicates an adequate existing capability. Do not repeat a
full environment inventory once the relevant facts are known.

No fixed binary/MCP/package-manager list is required by Rill. A tool name in
an
example, maintainer repository, Skill or report is not a consumer requirement.
Rill's own pinned toolchain is authoritative only inside the Rill repository.

## Enforcement and evidence

- Project-native local hooks provide fast feedback on the inputs they cover.
  Project-native hosted CI enforces the complete exact-candidate automated
  gate.
  Native platform permissions and repository protections enforce
  authorization.
- Independent review is separate from CI and is required only by the owning
  contract or material risk.
- Acceptance evidence must identify the exact candidate, applicable outcome,
  actual enforcement mechanism, observed result and evidence source.
- Documentation, declared tool names, unrun commands and green unrelated tests
  do not prove enforcement.

Rill's `@rill/standard` package provides a generic schema for recording outcome
evidence. The Standard contract itself is mandatory for every Rill-driven
consumer and rebuild. It validates report shape only. It does not choose the mandatory
outcome set for a consumer, install tools, execute commands, enforce CI or
prove
evidence authenticity. The owning project's native gates and hosted CI remain
authoritative.

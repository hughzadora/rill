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

## Project presentation and documentation contract

The first visible product surface is part of the quality floor. Every
Rill-driven repository must declare and verify a documentation contract.

| Surface           | Required result                                                                                                                                                           | Native enforcement                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Product README    | Explains audience, product boundary, benefit, supported limits, install, quick start, capabilities, configuration, examples, recovery, About, Acknowledgments and license | Markdown formatter/linter, link checks and review |
| Repository portal | Root `INDEX.md` maps important paths to responsibility and use when the repository has multiple apps, packages, contracts or substantial docs                             | Path/link check and review                        |
| Authority map     | Product, configuration, API, release and recovery claims have one authoritative source each                                                                               | Documentation contract and stale-reference checks |
| Language mirrors  | Alternate-language README or docs preserve semantic content and runnable commands                                                                                         | Mirror review and command parity checks           |
| Navigation        | Table of contents and headings match the document structure when complexity warrants it                                                                                   | Markdown lint and link validation                 |
| Format            | Markdown, code and data files pass the project's native format checks                                                                                                     | Formatter/linter hooks and hosted CI              |

The README is the user entry point. The repository index is the maintainer
source map. They serve different purposes and must not become duplicate
authority documents. Templates are adaptable examples. The consumer declares
the actual paths, About and Acknowledgments headings, formatting and link checks
through `DocumentationContractSchema`. The canonical README credits upstream
contributions; retain required legal notices and specific adaptation records.
Do not maintain a second general attribution registry.

## Rebuild structural acceptance

A rebuild is replacement, not repair-in-place or directory renaming. The
approved target structure determines code, repository portal, user and
developer entry points, configuration authorities, dependencies, toolchain,
hooks, CI, packaging and release boundaries. Inventory the complete scoped
baseline from native Git before implementation; a whole-product rebuild
covers every tracked baseline artifact. Record disposition (remove, replace
with actual targets, or explicitly retained) in the owning contract. Preserve
public behavior and authorized data/compatibility, not the legacy implementation.

Use the installed Standard's `checkRebuildGate` with the independent native
Git baseline and exact candidate inventories, approved scope and permitted
retentions. Whole-product scope
(`{ kind: "whole-product" }`) derives every baseline path automatically;
subsystem scope (`{ kind: "subsystem", paths }`) uses the externally approved
paths. Its snapshot shape is `{ commit, files }`, where files
maps tracked paths to Git object IDs. Its report shape is
`{ baseline, candidate, artifacts }`; each artifact has an action and rationale,
and replacement rows have nonempty targets. Bind the report to native commit
identities outside the committed report where necessary. A missing disposition,
unchanged replacement, surviving retired path or copied retired blob fails.
Use complete candidate inventories, not a curated file subset. The comparator
validates supplied data only, not semantic architecture or actual Git reads.

Project-native local and hosted CI must run the structural check and
negative tests against independently captured inventories. Where using a
non-JS stack, implement the same deterministic checks with native Git and the
existing test tooling instead of adding a JS runtime. Inspect residual flags,
configuration keys, callers, generated artifacts and dependencies; exercise
actual clean install/build/use and retired entry point rejection. Record the
observed result as an applicable Standard outcome (`rebuild-structure`);
do not defer it as external evidence. Textual diffs, report shape, renamed
files and green legacy tests are insufficient. Preserve approved upstream
notices and unaffected out-of-scope artifacts.

## Commit policy contract

Every Rill-driven repository must distribute and enforce one commit policy.
The default Rill policy is Conventional Commits with non-empty `Why:` and
`How:` body sections. Consumers may extend the policy only through a
documented project contract.

The policy must be available from the installed Standard release through
`commitlintConfig`, then connected to the consumer's native commit hook and
hosted CI. Standard distributes the policy and validation shape. Lefthook,
GitHub Actions or another native runner remains the execution mechanism.

## Delivery metrics

Metrics are evidence, not a performance quota. Record them for each integrated
phase, rebuild or release candidate when the host can observe them.

| Metric                | Definition                                                              | Rill requirement                         |
| --------------------- | ----------------------------------------------------------------------- | ---------------------------------------- |
| Usable delivery time  | Authorization start to first verified usable candidate                  | Record when available                    |
| Accepted feature cost | Actual model/compute spend attributable to accepted scope               | Record when available, otherwise unknown |
| Owner interventions   | Material corrective or supervisory interventions after authorization    | Record count                             |
| Rework count          | Material implementation cycles caused by defects or changed assumptions | Record count                             |
| Retry count           | Retries after classified failures                                       | Record count and changed hypothesis      |
| Quality check ratio   | Passed, failed and skipped required checks                              | Skipped checks cannot support acceptance |
| Review rework         | Material findings fixed after review                                    | Record findings and candidate SHA        |
| Acceptance coverage   | Applicable outcomes with PASS evidence / applicable outcomes            | All applicable outcomes require PASS     |
| Release recovery      | Time and result for rollback, restore or compensation where relevant    | Verify for stateful or released products |
| Maintenance burden    | Current low/medium/high/unknown assessment with evidence                | Record rationale                         |

Rill does not impose a universal numeric target for speed or cost. It imposes
honest measurement, exact-candidate binding and hard quality gates. Agents may
optimize the measurements only when correctness, security, privacy, reliability,
recovery and presentation requirements remain satisfied.

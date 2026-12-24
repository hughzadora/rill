# Engineering standard

Apply these principles to the consuming project's actual product and context.
Rill supplies reusable engineering judgment, not a runtime, generator, task
manager, authorization engine or mandatory enterprise process.

## Core interaction and completion

- Owner communication is compact and quantified: prefer tables, matrices and
  diagrams. Avoid long narrative, repeated explanations and progress
  narration.
- Material Owner decisions use the host-native structured choice interface
  (Claude Code `AskUserQuestion`). Do not interrupt active work with
  conversational Q&A or routine confirmation.
  Never imply completion through a final message or context summary.
  Completion
  requires actual deliverables, mandatory checks, acceptance evidence and
  updated records. Continue authorized work until delivered.
- Classify failures before retrying. Each retry must add evidence or change a
  material hypothesis. After two unsuccessful same-cause repair attempts, stop
  that path and switch strategy or report a concrete blocker. Never loop
  unchanged operations or weaken a mandatory gate.

## Environment discovery and Standard

- Inspect the current session's actual tools/MCPs and permissions, then inspect
  the consumer repository's manifests, lockfiles, scripts, CI and Git hooks.
  Select the most efficient supported capabilities while preserving the
  [released core toolchain](core-toolchain.json). Common core tools are
  required; derive applicable profiles from the actual product, and extend
  rather than replace them. Bun is the default JS/TS runner and package
  manager; Node is not a substitute. Product frameworks and MCPs remain
  project-specific.
- Verify inherited identities, pins, native execution and enforcement with
  `checkCoreToolchain` and local/hosted checks. The package validates
  declarations only; native evidence proves actual use. Same-tool compatible
  versions require consumer rationale and native compatibility evidence.

## Mandatory presentation, commit and delivery contracts

Every Rill consumer distributes a project-facing presentation contract through
`@rill/standard`. It must identify the canonical README, repository portal or
`INDEX.md` when the project has multiple areas, authoritative documentation,
language mirrors, navigation, mandatory About and Acknowledgments sections,
formatting checks and link checks. README and
portal pages are product entry points and must remain synchronized with the
implementation. The package templates are starting points, not a substitute
for product-specific content. Keep upstream credits in the canonical README;
retain required license notices and specific adaptation evidence without a
second manually maintained general attribution registry.

Every consumer also distributes one commit policy. The default policy is
Conventional Commits with non-empty `Why:` and `How:` body sections, enforced
by the native commit hook and hosted CI. A consumer may extend the policy only
through a documented Standard contract and must preserve the required intent
and implementation rationale.

Every substantive delivery records elapsed time, accepted features, retries,
rework, Owner interventions, required versus passed checks and maintenance
burden. Metrics expose process health. They do not authorize weakening quality
or optimize for speed at the expense of correctness.

## Rebuild acceptance

For an approved rebuild, follow the installed Rebuild Skill. Establish the
target structure and disposition of every scoped tracked artifact before
implementing. Whole-product replacement covers the entire baseline, including
the README/index, public and developer entry points, toolchain, manifests,
dependencies, configuration, hooks, CI and packaging. Use native Git snapshots
at the verified fallback and exact candidate, with the approved scope and
retentions, to enforce `checkRebuildGate` or its equivalent native checks.
Require fresh consumer journeys and negative checks of retired entry points.
Legacy content search, a changed path or a report alone is not acceptance.

## Hook safety

- Use Hooks only for narrow deterministic invariants with measurable benefit.
  Avoid blocking startup/prompt hooks, broad per-tool hooks and model-backed
  judges. Bootstrap/reminder hooks fail open. Block only explicit safety or
  native lifecycle invariants with objectively available state.
- Use short timeouts and test missing dependencies, malformed input and both
  intended allow/block paths. Project-native Git hooks and hosted CI enforce
  project-specific quality outcomes.

## Quality and scope

- Define observable acceptance for substantive work. A clear bounded change
  needs only the relevant intent and checks; routine work does not need a
  ceremony or a bespoke plan document.
- Deliver the smallest coherent usable slice. Sequence foundations before
  dependent features. Prefer installed, native and maintained upstream
  capabilities; add glue only for a demonstrated gap.
- Scale architecture and verification depth to risk, never below the project's
  required quality floor. Preserve correctness, security, privacy,
  reliability,
  recovery and applicable accessibility.
- Read original sources at the candidate revision. Treat search hits as leads,
  discard stale or conflicting results, and respect access denials. If
  required
  evidence remains unavailable, report the limit and stop dependent work.
- Fix material defects and remove obsolete paths. Leave confirmed nonblocking
  imperfections alone once acceptance is satisfied. Do not restart delivery or
  repeat review for nonmaterial findings.

## Contracts and schema-first design

- Identify the authoritative owner of each domain: project manifest, API
  contract, database schema, plugin metadata, release sequence or platform
  policy. Keep one source of truth per domain.
- Parse external data at the boundary with the project's existing schema and
  native validators. Use the inferred types internally. Reject invalid,
  conflicting or unsupported data rather than silently coercing or falling
  back.
- Derive manifests, generated configuration, documentation metadata and
  packaged representations from canonical inputs. A generated projection may
  be checked into source when a native consumer requires a static file, but it
  must be deterministically regenerated and checked against its authority. It
  must never become a second manually maintained source of truth.
- Model legal states, invariants and transitions before complex logic. Keep
  domain rules separate from I/O and host adapters. Avoid redundant schemas,
  generic frameworks and generated registries that add no enforceable value.
  For HTTP interfaces, use the project's existing schema and OpenAPI
  facilities.
  For CLI, SDK, events, configuration and persistence, use the smallest
  suitable
  contract. Do not add HTTP, a database or code generation merely to satisfy a
  process.

## Reliability, security and recovery

Design predictable errors and exit status. Make retries safe; use
idempotence
where duplicate effects matter. Define timeout, conflict, interruption and
recovery behavior for consequential operations.

- Validate permissions at the native boundary. Keep authentication,
  authorization and domain validation distinct. Do not treat prompts, role
  names
  or application metadata as access controls. Never bypass native denials.
  Protect secrets and personal data. Avoid logging credentials, tokens,
  private
  records or sensitive payloads. Test denial and failure paths where relevant.
- Preserve public compatibility or record approved breaking changes, migration
  and recovery. Update consumers and derived artifacts together.
  Use real integration behavior for critical paths. A unit test or schema
  parse
  proves only its stated contract; it does not prove an external platform,
  production deployment or user experience.

## Verification and review

- Local hooks are fast feedback on the inputs they cover. Run affected checks
  for routine work; run the complete local gate for gate, toolchain, release
  and
  integrated parent changes.
  Hosted CI verifies the complete exact candidate and remains authoritative
  for
  automated gates. Never weaken hosted coverage to reduce local feedback cost.
- Independent review examines semantics and risk that deterministic checks
  cannot establish. Use it when the owning Issue or applicable platform policy
  requires it. CI is not independent review; self-review is not independent
  review; Advisor consultation is not a universal gate.
  Test representative positive and negative behavior, important failure
  states,
  security, privacy, recovery and accessibility. Reverify after material fixes
  against the exact candidate SHA.
  For UI changes, inspect real journeys and loading, empty, populated,
  invalid,
  denied, offline, destructive and recovery states as applicable. Check
  keyboard,
  focus, labels, contrast, input modes and reduced motion. Use WCAG 2.2 AA as
  a
  web reference; an automated scan alone does not prove conformance.

## Product craft

Use the project's existing design system, native components and installed
design
skills before introducing a library. Apple, Stripe, Tesla and Vercel are craft
references, not brands to imitate.

Make the primary task and action clear. Use consistent hierarchy,
typography,
spacing, interaction patterns and actionable copy.

- Preserve user context and input. Provide predictable feedback, sensible
  defaults and deliberate motion that respects reduced-motion preferences.
- Design error, permission, empty, loading and recovery states with the same
  care as the happy path. Test realistic long, missing and boundary data.
- Apply the same craft to non-UI products: understandable contracts, clear
  diagnostics, predictable behavior, install/update and recovery. Do not force
  visual work on a backend-only task.

References: [Apple Human Interface
Guidelines](https://developer.apple.com/design/human-interface-guidelines/),
[Vercel Web Interface Guidelines](https://vercel.com/design/guidelines),
[WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Repeatability and evidence

Rill consumers use the native repository marketplace for Skills and verified
versioned Release assets for the Standard package. The Marketplace source is
the
public Rill GitHub repository; installation does not prove consumer source
isolation. Verify actual host controls in the selected consumer session and
report limits. Consumer sessions must use their own project sources and must
not
require a Rill checkout or maintainer cache.

Projects own their configuration, commands, contracts, checks and lifecycle.
A declared tool list does not prove a gate runs or detects failure. Use native
caches and affected-input local checks, plus complete hosted CI. Do not add a
custom runner or parallel tracker to reproduce existing host behavior.

Use actual delivery records to assess time to first usable product, cost per
accepted feature, rework, corrective Owner interventions and maintenance
burden.
Do not infer cross-product repeatability, commercial equivalence or economic
benefit from one release, green tests, counts or instructions. Do not spend
additional quota or create telemetry to prove an unapproved experiment.

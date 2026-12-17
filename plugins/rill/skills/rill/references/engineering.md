# Engineering policy

For product READMEs and repository indexes, apply the authoritative
[documentation quality reference](documentation.md); the linked
[README template](readme-template.md) and
[repository index template](repository-index-template.md) are adaptable examples.

The Owner decides product intent, acceptance, consequential choices and
high-risk authorization. Agents own end-to-end engineering, including diagnosis,
implementation, verification, coordination and recovery. Rill targets repeatable
pure-agent and solo-agent production of independently usable commercial-grade
software, not a bespoke enterprise workflow per project.

## Quality floor and lifecycle

- Define the user outcome, affected contracts and observable acceptance before
  substantive work. Clear bounded changes need only relevant intent and checks.
  Read-only research does not authorize implementation.
- Sequence foundations before features; deliver the smallest coherent usable
  slice. Reuse installed, native and maintained upstream capabilities first.
  Compare alternatives with a reversible experiment only when it resolves
  material uncertainty. Stop when evidence is sufficient.
- Treat search hits as leads. Bound semantic discovery to the authorized owning
  project before querying. Read the original file at the candidate revision to
  verify each relevant location and claim. Discard stale or conflicting hits.
  If scope is uncertain, discovery is unavailable or denied, or a hit fails
  verification, use only authorized project-local search and original sources.
  Respect access denials; if required evidence remains unavailable, report the
  limitation and stop the affected work.
- Query native APIs or CLIs for factual state. Use the project's validators and
  negative tests for contracts: confirm valid input succeeds and invalid input
  is rejected as specified. Unexpected acceptance or any mandatory validator
  failure blocks `PASS`. Distinguish observed results from judgment about
  meaning and risk. When relevant, cite the actual tool, source location and
  revision, result and remaining unknowns in existing PR evidence.
- Implement, exercise integrated user behavior and relevant failures, remove
  obsolete paths, and reverify the changed candidate. Deliver through native
  checks, review, release and recovery. Observe usage and evolve against the
  owning issue; no universal stage ceremony or parallel tracker.
- Correctness, security, privacy, reliability, recovery, required gates and
  applicable product usability/accessibility are acceptance floors. Scale
  architecture and verification depth to risk, not the floor. Distinguish
  implementation, automated verification, independent review, Owner acceptance
  and actual user evidence.
- Ship the smallest coherent usable result. Leave confirmed nonblocking minor
  defects or cosmetic imperfections unresolved when they do not violate required
  behavior, structural integrity, security, privacy, reliability, recovery,
  applicable accessibility or mandatory gates. Record significant limitations
  honestly in the existing issue/PR; trivial polish needs no mandatory backlog.
  Do not restart delivery or repeat review for nonmaterial findings. After two
  failed attempts on the same premise, test it directly; stop attempts without
  new evidence. Never suppress a required failing check or misclassify an
  uncertain material defect. Resolve actual blockers and re-review material
  changes only.

## Contracts and architecture

- Model domain data, legal states, invariants and transitions before complex
  logic. Use clear types, explicit module dependencies and pure domain logic
  where useful. Parse external inputs at boundaries; trust checked types
  internally. Keep one authority per contract, derive or validate representations,
  and make ownership and consumers discoverable.
- For real HTTP interfaces use the project's schema and native OpenAPI
  facilities. For CLI, SDK, events, configuration and persistence use appropriate
  contracts. Do not add HTTP, a database, code generation or a schema per
  function merely to satisfy a process.
- Design predictable errors and exit status, safe retries, idempotence where
  duplicate effects matter, and explicit timeout, conflict and recovery
  behavior. Test invalid input, interrupted operations, retries and old
  consumers where relevant. Preserve public compatibility or record approved
  breaking changes, migration and recovery. Update callers and derived
  artifacts together; do not preserve accidental internal interfaces.
- Avoid speculative abstraction and shared mutable state. Separate ownership
  before adding serialization. Delete redundant code first; favor readable
  designs and native tools. Make repeatable operations rerunnable through
  existing tools; custom automation needs a demonstrated gap and net benefit.

For public interfaces, see Stripe's [errors](https://docs.stripe.com/api/errors),
[idempotency](https://docs.stripe.com/api/idempotent_requests) and
[versioning](https://docs.stripe.com/api/versioning) as design references.
Adopt applicable outcomes, not Stripe's private architecture or release cadence.

## Product craft

For work changing what users see, understand or do, identify representative
journeys and use the existing project design system, native components and
available design skills before inventing another library. Apple, Stripe,
Tesla and Vercel are craft references, not brands to imitate.

- Make the primary task and action clear. Use consistent hierarchy, typography,
  spacing, interaction patterns and actionable copy. Preserve context and
  input. Provide predictable feedback, sensible defaults and deliberate motion
  that respects reduced-motion preferences.
- Design relevant loading, empty, populated, validation, permission, error,
  offline, destructive and recovery states. Verify realistic long/missing
  data, relevant device sizes, keyboard/focus, labels, contrast and input modes.
  Use platform accessibility guidance and applicable WCAG 2.2 AA criteria for
  web surfaces. Do not claim conformance from an automated scan alone.
- Exercise actual UI in the intended browser/device when available, with
  representative data and navigation. Capture useful redacted evidence on the
  exact candidate. A mockup, screenshot, lint pass or build alone does not
  establish usable product quality. Missing required target access is a blocker.
- Apply the same craft to non-UI products: understandable contracts, help,
  clear diagnostics, predictable behavior, install/update and recovery.
  Do not force visual work on a backend-only task.

References: [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/),
[Vercel Web Interface Guidelines](https://vercel.com/design/guidelines),
[WCAG 2.2](https://www.w3.org/TR/WCAG22/).
Use installed design guidance when applicable; do not import its hooks,
dependencies or gates without examining their need, authority and budget.

## 5S principles

1. **Ownership.** Put each responsibility beside its owner; keep one authority.
2. **Simplicity.** Prefer deletion, upstream reuse and the smallest complete
   design. Reduce reader load and hidden state; avoid gratuitous layers.
3. **Boundaries.** Validate inputs at entry; keep dependencies and ownership
   explicit. Separate independent writers.
4. **Consistency.** Use established interfaces and conventions. Migrate
   callers and checks with a contract change.
5. **Continuous upkeep.** Remove obsolete paths and duplicated policy in the
   same change. Keep upstream attribution, licenses and actual integration
   references current using existing manifests and documentation.
6. **Handoff.** Leave scope, exact candidate, acceptance and evidence sufficient
   for another agent. Bound context; delegate independent work only where the
   result justifies cost. Never simulate independent review.
7. **Definition of done.** Prove real behavior, not implementation details.
   Explain measured numbers and limitations; report skipped checks. Fix root
   causes; after two failures on the same premise, test the premise directly.
   Stop repeated attempts without new evidence; preserve safe state and report
   the blocker. Ship the smallest coherent usable result. Leave confirmed
   nonblocking minor defects or cosmetic imperfections unresolved when they do
   not violate required behavior, structural integrity, security, privacy,
   reliability, recovery, applicable accessibility or mandatory gates. Record
   significant limitations honestly in the existing issue/PR; trivial polish
   needs no mandatory backlog. Never suppress required failing checks or
   misclassify uncertain material defects. Re-review material changes only; do
   not restart delivery for nonmaterial findings.

These principles adapt portable outcomes of pstack; use installed upstream
guidance where applicable rather than vendoring its host-specific prompts,
model routes or orchestration. See the
[pstack attribution](../../rill-heritage/references/pstack-LICENSE).

## Repeated production and verification

Rill consumers use the versioned plugin archive installed through the GitHub
Release marketplace and their own project sources. Provision the marketplace
catalog and published artifacts outside consumer agent sessions; Claude Code
fetches and caches the public catalog from the Rill GitHub repository. Consumer
sessions must never read, clone, search or depend on Rill's development repository
or checkout/cache, including through MCP or semantic search. This native install
cache does not prove runtime access isolation; verify native controls in actual
consumer sessions and report limits. Rill maintenance and trusted
installation provisioning are scoped source-access exceptions. Repository
instructions always mean the consuming project's repository; consumer workflows
require no Rill-source links.

Projects own native configuration, commands, contracts and lifecycle. Apply
the Standard toolchain contract and effective project checks; a declared tool
list is not proof a gate runs or detects failure. Use native caches,
affected-input local checks and required integrated CI; never weaken coverage
or treat stale evidence as current. Targeted negative tests should detect fake
success, skipped checks, unsafe suppression, swallowed errors and invalid
boundary data. Do not add a custom runner or tracker. Actual independent
consuming-project agent delivery is production acceptance evidence; Rill
repository checks and install/schema smoke tests are supporting evidence only.

Keep three evidence layers distinct. Local hooks give fast staged feedback on
the inputs they cover. The required integrated CI check is the authoritative
complete verification on the exact candidate, and no local run replaces it.
An independent review judges semantics, correctness and risk that
deterministic output cannot establish; hosted CI is not an independent review.
Scale local work to the affected inputs, and keep a full local run of the
complete check for gate, toolchain and release changes and for integrated
phase acceptance.

Use actual delivery records to assess time to first usable product, cost per
accepted feature, rework, corrective Owner interventions and maintenance burden.
Do not infer repeatability, commercial equivalence or economic benefit from one
release, green tests, counts or instructions. Do not spend additional quota or
create telemetry to prove an unapproved experiment.

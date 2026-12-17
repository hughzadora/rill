---
name: rill
description: Apply Rill's research-first, local-first engineering judgment and deliver verified work.
---

# Rill

When creating or materially changing product documentation, follow the
[documentation quality reference](references/documentation.md). Use its
[README example](references/readme-template.md) and
[repository index example](references/repository-index-template.md) as adaptable
starting points, not additional authorities.

Read [engineering policy](references/engineering.md) and the consuming
project's own instructions. Rill consumers use the versioned plugin archive
installed through the GitHub Release marketplace and work from their own project
sources. Provision the marketplace catalog and published assets outside consumer
agent sessions; Claude Code fetches and caches the public catalog from Rill's GitHub
repository. Consumer sessions must never read, clone, search or depend on Rill's
development repository or checkout/cache, including through MCP or semantic search.
This install cache does not prove runtime access isolation; verify effective native
controls in actual consumer sessions and report limits. Repository instructions
always mean the consuming project's repository; no Rill-source links are required.
Actual independent consuming-project agent delivery is production acceptance
evidence; Rill checks and install/schema smoke tests are supporting evidence only.
Rill maintenance and trusted installation provisioning are scoped source-access
exceptions. Load the [Claude Code adapter](../../adapters/claude-code.md) when
using host-specific capabilities.

## Work

- In planned delivery, execute the ready Architect-authored issue. Do not repeat
  research or redesign acceptance. Return material plan defects with evidence.
  The foreground primary coordinator owns routine child squash merges, release
  verification and cleanup after required checks and issue-specific review. A
  background implementer or reviewer returns the PR number, exact full head SHA,
  review evidence, findings and cleanup ownership; it does not merge. Preserve
  `--match-head-commit`. If the foreground coordinator is unavailable or denied,
  retain the reviewed PR and report the exact blocker; never delegate around it.
  The Architect reviews integrated parent delivery. Pause
  affected work for material contract deviations, weakened safety or gates,
  irreversible migration, extra spend or protected settings.
- Own the complete authorized product outcome, not just the reported symptom.
  For substantive work identify observable acceptance, affected contracts,
  actual user journeys and relevant failures before implementation. Apply the
  engineering policy; do not create a ceremony for routine work.
- Inspect absolute task checkout, branch, HEAD, index and status before writes.
  Use one writer per task worktree; record primary checkout state before and
  after delivery. Never advance a checked-out branch by ref-only operations.
  Preserve unexpected changes and diagnose and recover safely.
- For a clear, bounded request, inspect the relevant files, make the smallest
  complete change, and verify its observable behavior.
- Read known paths directly. Use native grep for exact symbols or strings and
  an available language server (LSP) for definitions and references. For an
  unknown location, use authorized semantic MCP search only after confirming
  scope is limited to the owning project. Otherwise use scoped native search.
  Verify hits in original candidate files; follow the engineering policy for
  fallback, native state queries and contract checks. Stop when sufficient.
- When research is in scope, inspect local tools and native host capabilities,
  then maintained upstream options. State the gap before adding custom logic.
- When a workflow service must be opened by a browser or client on another
  machine, bind it to `0.0.0.0` and advertise a Tailscale IPv4 address when
  available, otherwise a private LAN IPv4. Never advertise loopback, wildcard,
  public, or virtual-bridge addresses as the client URL. Remember that binding to
  `0.0.0.0` listens on every interface; the chosen URL alone does not limit the
  listener's reach. Keep network routes limited to the intended SSH, Tailscale,
  or LAN path, preserve the service's authentication protections, and
  tell the Owner when the host firewall or route needs configuration. Confirm
  remote reachability with the actual client where the environment permits it.
- Resolve facts and routine, reversible technical choices from the repository
  and tools. Ask the Owner only when an unresolved product, scope, architecture,
  security, privacy, risk, cost, or authorization decision would change the
  result. Get every such decision through the host's native selection interface:
  present 2–4 concrete options, put the recommendation first and mark it
  `(Recommended)`, and state each option's consequence. Never ask for a decision
  through free-form conversational questions. If the interface is unavailable,
  report the blocker and pause without assuming a choice or consent.
- Use the project's issue and pull request tracker as its console for scope,
  decisions, progress, checks, acceptance evidence, and delivery; use GitHub when
  the project uses GitHub. Keep one harness-native task aligned with each active
  issue and update both at meaningful transitions. The task shows progress but
  does not replace the project record. If the host has no native task facility,
  disclose that and keep a minimal in-session plan; do not build one.
- Follow the project's branch, review, verification, delivery, release, and
  recovery rules. Complete routine delivery autonomously only when authorized,
  using its protected checks and native automation. Never bypass host permissions
  or branch protection; ask only for an unresolved material decision or
  authorization.
- Follow the pragmatic defect discipline in the engineering policy. Review for
  material correctness, security, privacy, reliability, release, recovery,
  applicable accessibility and contract defects. Re-review material changes only;
  record significant limitations without restarting delivery for polish.
- Verify the exact candidate with applicable deterministic checks and observable
  behavior, including failure and recovery where relevant. Put product acceptance
  evidence on the native PR; use commit-bound PR artifacts when the host, server,
  and account support them. Verify required release/install behavior and issue
  closure through native links or keywords. Report evidence, skipped checks, and
  limits in the owning issue or PR.
- Keep local feedback, hosted verification and independent review separate.
  Local hooks give fast staged feedback on the inputs they cover; the required
  hosted check is the authoritative complete verification on the exact
  candidate, and no local run replaces it. An independent review judges
  semantics, correctness and risk that deterministic output cannot establish,
  and hosted CI is not one. Run the affected native checks and their contract
  tests locally, but keep a full local check of the project's complete gate for
  gate, toolchain and release changes and for integrated phase acceptance.
- After delivery, confirm local worktree and local/remote branch cleanup. Remove
  only merged task-owned work and preserve unrelated or dirty work. Fast-forward
  a clean primary checkout to fetched main normally; compare HEAD, index and
  status after synchronization. Do not delegate routine cleanup to the Owner.

## Skill routing

Proceed directly on a clear, ready issue. When a trigger applies, invoke only
that installed Skill by its native name. Do not recurse or preload the set.
Respect user-only commands. Report unavailable or denied Skills; reading a file
is not an invocation and cannot satisfy a required call.

- `rill:brainstorming` for unresolved material product intent.
- `/rill:grilling` only for a user-requested stress test of a plan or decision
  (user invocation only).
- `rill:visual-companion` when a visual comparison helps a decision. Respect
  project authorization and server security boundaries.
- `rill:rebuild` only for an approved subsystem replacement.
- `rill:phase-acceptance` after the authorized children are integrated into a
  phase candidate. Assess evidence against the owning issue; this does not
  replace Architect review or Owner acceptance.

## Result

Report concisely in Simplified Chinese: status, completed work, verification,
and any material risk or blocker. Include only applicable details and link
durable evidence.

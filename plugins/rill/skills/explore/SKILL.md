---
name: explore
description: Use FIRST for substantive or underspecified requests, architecture replacement, technology choice or explicit exploration. Gather external primary-source evidence before handing material unresolved intent to grilling and brainstorming. Skip settled routine fixes.
---

# Explore

Start from the outcome and constraints, not the current implementation. The
best answer may be an existing upstream feature, a different technology,
removing a layer, or doing nothing. This is a read-only discovery method, not
an implementation phase or a standing research scheduler.

## Establish the decision

- Read the owning Issue and decisions, relevant repository instructions, source,
  user entry, tests and actual environment. Determine the outcome, who benefits,
  what must stay true, the cost of failure and what has already been approved.
- Classify facts you can retrieve, assumptions to challenge, decisions left to
  the agent and material questions only the Owner can resolve. Do not make the
  Owner retrieve information or reopen an approved decision.
- Before proposing acceptance criteria or a candidate shape, classify
  proportional scope: core outcome and mandatory safeguards versus marginal
  conveniences. Choose the simplest maintained native mechanism; a marginal
  need without proportionate native support is recorded as a limitation and
  omitted, not used to justify new infrastructure. Decide this from the outcome
  before evaluating candidates, not after a failure.
- For a settled mechanical fix with no explicit research request, return the native direct route immediately.
  If a request is explicitly research-only, keep that boundary through the
  entire exploration. Never turn a recommendation into authority to build.

## Advisor role for material exploration

Bind consequential exploration to the host's already configured, authorized
Advisor or equivalent read-only research role when one is available. Discover
the actual role and supported native delegation mechanism; do not hard-code a
vendor, model ID, routing group or provider. A configured role is not consent
to new spend, permissions or external disclosure. The primary agent supplies
the outcome, constraints, approved source scope and budget without its
preferred solution; the Advisor applies the research method below and returns
sources, alternatives, counterexamples, uncertainties and a falsifiable proof.
Use one native delegation, not a committee or a second implementation agent.

A host may provide a model-backed consultation tool or a separately configured
research agent. Use the latter for evidence retrieval if the consultation tool
cannot search sources itself, is unavailable or is being retired. Use the
configured model through the host's native role or session directly if that is
the supported route; record the actual invocation and observed result, not
merely the presence of a setting. Do not silently substitute another model,
enable a deprecated feature, or require a global configuration change. If no
authorized Advisor role is available, use the primary agent's own read-only
research with the same evidence floor; mark unresolved coverage UNVERIFIED.

The Advisor's delegated scope ends at the evidence handoff. Reuse independently
verified primary-source findings; re-fetch only a decisive unresolved fact.
The primary agent owns the recommendation, the structured decision frontier
and invocation of grilling/brainstorming below; the Advisor never approves
implementation, writes product files or asks a separate Owner question.
Research-only requests stop at the evidence; settled routine fixes never
invoke the Advisor.

## Explore broadly, investigate deeply

1. Search outside the current stack and implementation: mature upstream
   capabilities, relevant architectures and engineering principles, and
   emerging approaches where they could change the outcome. Ask who already
   solved an equivalent problem, including in other industries or adjacent
   ecosystems. Prefer official documentation, published engineering research,
   source code, releases, maintained GitHub repositories and issue history over
   summaries, aggregated lists or popularity. Start with short, outcome-based
   queries that name the problem category or capability and its synonyms, not
   only current vendors, tools or every implementation constraint in one query.
   When a search returns no useful results, remove narrow terms, try a synonym
   or adjacent domain, or search an official source
   directly; empty hits are not evidence that no solution exists.
   Use complementary retrieval lanes for consequential decisions: a broad,
   vendor-neutral ecosystem search (including public repositories), and the
   relevant platform's official documentation, native capabilities, release
   notes and known limitations. A repository search cannot substitute for a
   platform's current documentation. Discover the host's existing search tools
   or upstream's public documentation search; use public capability terms,
   never private project details. Screen the strongest relevant results from
   each lane before narrowing.
2. Follow the strongest relevant leads. Compare genuinely distinct approaches,
   including the native/direct maintained option or no custom work, and where
   justified a replacement of the current design. Do not assume Rill or any
   existing framework deserves to survive. Distinguish proven capabilities
   from experimental features and examples; verify version, release activity,
   maintenance, scope, license and compatibility with the actual constraints.
   For a material technology or replacement decision, assess at least two
   distinct sourced candidates when available; if search is incomplete, say
   exactly what remains unknown.
3. Challenge the apparent winner. Run a separate counterexample search for
   the proposed mechanism combined with the actual deployment/runtime boundary
   and terms such as limitations, compatibility, migration or failure. Read
   the primary source behind decisive claims, not just a search snippet or
   release announcement. A capable native feature can still be wrong for this
   project's exact configuration. Check actual versions and integration
   boundaries against that evidence; distinguish a documented limitation
   from a locally reproduced result. Look for migration/recovery costs,
   security and operating costs. Use the bundled [attack the premise](../rill/references/pstack/principle-attack-the-premise.md)
   principle when an assumption may be wrong. Test whether the option actually
   eliminates work rather than relocating it. Before recommending custom work
   or keeping the current implementation, actively try to disprove that choice
   with a maintained alternative. Missing evidence is not evidence that the
   current solution wins; report uncertainty and propose a bounded comparison
   instead. Name the smallest falsifiable proof, threshold and stop condition.
4. Narrow search when additional evidence is unlikely to alter the decision,
   when a clear maintained option meets the actual contract, or when an
   authorized research budget is reached. When a material recommendation still
   depends on one retrieval lane or a weak search, obtain an independent
   discovery pass using a host-native read-only research agent when available
   and authorized, or a separate source search with different terms and
   ranking. Give it the outcome and constraints, not the preferred solution.
   Merge source-backed findings and contradictions, not votes. If no credible
   coverage is achieved within budget, mark the decision UNVERIFIED and propose
   a bounded proof; do not promote the incumbent by default. Do not repeat the
   same failed search. No fixed reviewer/model panel or required paid route.

Read and inspect only. Do not write product code, create a second specification,
install dependencies, launch upstream scripts or run untrusted code during
discovery. Do not send private business data to external services. A runnable
experiment is a separate, explicitly authorized and isolated spike. If access
is denied, use available evidence and report the limitation; never evade it or
invent a finding.

## Synthesize and route

Provide a compact evidence-based recommendation in the existing task context.
Separate observed facts (with primary-source links and exact versions or
revisions where relevant), inferences, alternatives/trade-offs, unknowns and the
proposed falsifiable check. For verification results, use the [handbook evidence
classes](../rill/references/engineering.md#evidence-classes-and-enforcement-limits); distinguish primary-source research from observed behavior. Record material
decisions in the owning Issue only when authorized and as part of the existing
design workflow. Do not create a second research report, specification,
registry or progress tracker by default.

Choose exactly one continuation:

- **Research-only or no further authority:** return the findings and stop without
  implementation. Offer any next decision as a proposal; an explicitly approved
  research-only request never enters implementation or creates a new task. Explicit
  invocation of Explore does not cancel an accompanying substantive design or
  authorized implementation request; route that request by its actual scope.
- **Settled scope:** return the verified scope, recommendation and existing
  approval to the caller. Proceed through the native direct cycle if the task
  authorizes implementation, or the approved Issue/plan for substantial work.
  Do not ask a routine second question.
- **Substantive unresolved intent:** invoke [grilling](../grilling/SKILL.md) and
  [brainstorming](../brainstorming/SKILL.md) as the native `rill:grilling` and
  `rill:brainstorming` pair (select their installed equivalents on hosts with
  different naming). Load the complete methods together only **after external
  research**. Invoke both in the same tool-use round if supported; otherwise
  load brainstorming first, then grilling. Before presenting any native
  decision, confirm both Skill tool invocations occurred for this discovery;
  if only one did, invoke the other now. Do not let the first method begin a
  separate interview. If external
  evidence is unavailable, state the limitation and unresolved consequence
  rather than fabricating research. Where native invocation is unavailable but
  the installed files are accessible, read and apply both in full; identify
  that as a file-based method, not an invocation. If either is unavailable,
  report the gap and continue only independent settled work.

Use grilling's design tree/frontier inside brainstorming's one discovery
conversation, sharing this research, not running two interviews. The first
native structured choice contains only the unresolved material frontier,
concrete options, recommended answer and consequences. Wait for real decisions;
do not simulate choices. Reuse research and approvals when resuming. The
approved design lives in the owning Issue, then the complete
[writing-plans](../writing-plans/SKILL.md) method turns it into verifiable units.
The caller must not invoke Explore, grilling or brainstorming again for the
same discovery. If a genuinely new material question appears, return to that
decision, not the entire intake.

Design influences: [OpenSpec explore](https://github.com/Fission-AI/OpenSpec/blob/4f1cfc7be541eb04ecb11f4356d2642bdf6c9d17/skills/openspec-explore/SKILL.md)
for read-only open inquiry; [Anthropic product brainstorming](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/product-management/skills/product-brainstorming/SKILL.md)
for comparing existing solutions and challenging premises; [Anthropic research engineering](https://www.anthropic.com/research/multi-agent-research-system)
for following multiple research directions before narrowing. These references
inspire this method; no upstream CLI, workflow store, server or model panel is
bundled or required.

# Upstream Skill Adaptation Record

Rill adapts upstream Skills by preserving their method and section structure.
The only intended changes are the host-native Owner interaction mechanism,
Rill's Issue/PR and documentation output ownership, and explicit Rill
constraints such as complete solo-agent delivery. Upstream source revisions
and
MIT notices are recorded in
the [plugin README acknowledgments](../plugins/rill/README.md#acknowledgments).

## Source and structure comparison

| Skill                       | Pinned source                                                  | Upstream lines | Rill lines | Preserved structure                                                                                                                         |
| --------------------------- | -------------------------------------------------------------- | -------------: | ---------: | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Superpowers `brainstorming` | `obra/superpowers@522986dabe61efd8bee711a6ffe30df679cf6195`    |            355 |        389 | All upstream sections, design gates, approach comparison, playbacks, sizing, written design, builder check, red flags and visual companion. |
| Superpowers `writing-plans` | `obra/superpowers@522986dabe61efd8bee711a6ffe30df679cf6195`    |            204 |        260 | All upstream plan structure, scope, file architecture, task sizing, step granularity, TDD task sequence, self-review and execution handoff. |
| Matt Pocock `grilling`      | `mattpocock/skills@dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf`   |             30 |         55 | Full design tree, rounds, dependency-aware frontier, recommendations, fact/decision separation and completion condition.                    |
| Rill main workflow          | Rill v0.1.36 source `04069fff4d3a82e67e0c99c19203602b9bb14c7e` |            199 |        199 | Full five-stage action workflow, evidence, authority, permission boundaries and Skill routing.                                              |
| Rill phase acceptance       | Rill v0.1.36 source `04069fff4d3a82e67e0c99c19203602b9bb14c7e` |            145 |        145 | Full evidence categories, outcomes, review boundaries, records and delivery.                                                                |
| Rill rebuild                | Rill v0.1.36 source `04069fff4d3a82e67e0c99c19203602b9bb14c7e` |             72 |         72 | Full fallback, replacement, obsolete-reference removal and recovery phases.                                                                 |
| Rill visual companion       | Rill v0.1.36 source `04069fff4d3a82e67e0c99c19203602b9bb14c7e` |             26 |         26 | Full visual comparison purpose, native decision interface and security guide route.                                                         |

Line counts are descriptive, not acceptance criteria. Section and behavior
retention are the acceptance criteria; future upstream revisions must be
compared at their pinned revision before adoption.

## Deviation matrix

| Upstream behavior                                | Rill adaptation                                                                                                                                       | Reason                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Conversational questions and answer rounds       | Material Owner choices use Claude Code `AskUserQuestion`; independent choices are grouped where the native UI permits.                                | Owner's non-negotiable interaction contract.                                                    |
| Open-ended fact gathering from the user          | Agent researches facts from the current project and actual available tools; only material decisions go to Owner.                                      | Owner owns intent and exceptional decisions, not routine information retrieval.                 |
| Design approval in a chat exchange               | The same design gate is represented as a native structured choice. Explicit Owner instruction to skip questions/build directly remains authoritative. | Preserve the upstream gate while changing only its interaction channel.                         |
| `superpowers:writing-plans` handoff              | `rill:writing-plans`, which retains the full upstream planning structure.                                                                             | The Rill plugin must provide the referenced Skill without requiring a second plugin.            |
| `docs/superpowers/*` output directories          | Use the consumer's existing documentation conventions; GitHub Issue remains requirements/authorization, PR remains implementation/evidence.           | Avoid hard-coded output paths and parallel trackers.                                            |
| Mandatory fresh subagent for builder/fact checks | Primary agent performs the work; fresh-context review/subagents are optional when available and justified.                                            | Pure-agent/solo-agent workflows must complete at the same quality floor; Architect is optional. |
| User chooses subagent versus native execution    | Primary agent selects solo or optional native parallel execution based on independence, risk and coordination cost.                                   | Routine execution mode is agent-owned; no extra Owner questionnaire.                            |
| Fixed example commands/tool names in planning    | Commands are discovered from consumer manifests, scripts, lockfiles and CI while preserving applicable core tools.                                    | Examples remain project-specific; the released applicable core is inherited.                    |

No upstream workflow section was removed to reduce length. Changes above are
interface/output/role compatibility adaptations; the original method remains
visible in the adapted Skill.

## Review procedure

When updating an adapted Skill:

1. Check out the exact upstream revision recorded in the plugin README.
2. Compare the complete upstream file with the current Rill adaptation.
3. Classify each difference as upstream change, Rill interface adaptation,
   consumer-output adaptation, explicit Rill policy conflict, or accidental
   loss.
4. Restore accidental loss. Any intentional deviation must be recorded above
   and remain consistent with #32.
5. Run the structural fidelity tests, Claude plugin validation and full
   repository gates on the exact candidate.

## Issue 93

Rill-owned workflow and Claude adapter clarify checkpoint recovery and
native authorization after observed interruptions. Rebuild follows the
same conditional review rule. Actions adds checkout isolation after a
cleanup incident. No vendored upstream methods or examples changed.

## Issues 94 and 95

Rill-owned Skills delegate profile extensions, compatible versions and
outcome names to consumers. The evidence envelope replaces duplicate
outcome counts for new integrations. Review stays conditional on the
owning clause. No upstream Skill source, method or examples changed.

The consumer policy moves the outcome registry, the applicability profiles,
the owned tool versions and the commit body sections into a file the project
owns. The Standard validates identity, presence and justification. A project
adds or removes an outcome, defines a profile or keeps its own tool version
without a Rill change, so an upstream release no longer forces a Standard
release or a consumer edit. No upstream Skill source, method or examples
changed.

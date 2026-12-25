# Architecture

Rill is a native-first standard and a small reference implementation, not a
new agent runtime. The host and consuming repository execute and enforce the
work. The native marketplace provides one adapted upstream method set. Explore
performs open evidence-based inquiry before joint discovery, rather than adding
a workflow runtime. The [engineering handbook](../plugins/rill/skills/rill/references/engineering.md)
owns policy. This map explains its placement, not a second policy.

## Authority and ownership

| Concern                                     | Authoritative source                                                                                                                                             | Boundary                                                                                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog identity and source path            | [Marketplace catalog](../.claude-plugin/marketplace.json)                                                                                                        | Native host resolves one package                                                                                                       |
| Shared release metadata                     | [Claude manifest](../plugins/rill/.claude-plugin/plugin.json)                                                                                                    | [Codex manifest](../plugins/rill/.codex-plugin/plugin.json) projects it into its native interface; contract test detects drift         |
| Skill membership and payload                | [Shared Skill directory](../plugins/rill/skills/)                                                                                                                | Both manifests discover the same directory; no replicated roster                                                                       |
| Bundled methods and provenance              | [Main Skill](../plugins/rill/skills/rill/SKILL.md), linked methods and [upstream mapping](../plugins/rill/skills/rill/references/engineering.md#acknowledgments) | Preserve full adapted methods, reference resources and notices                                                                         |
| Maintainer upstream provenance              | [APM manifest](../apm.yml), [generated lock](../apm.lock.yaml)                                                                                                   | Original source material and licenses in isolated scratch only; no consumer APM or raw method activation                               |
| Product requirements and authorization      | Owning GitHub Issue and Owner decisions                                                                                                                          | Agent plans within agreed intent; native permissions remain authoritative                                                              |
| Candidate and evidence                      | Owning PR, Git tree, native CI                                                                                                                                   | Independent review when required; no self-approval                                                                                     |
| Native instruction hierarchy                | [Root agent map](../AGENTS.md), [module entry](../examples/typescript/AGENTS.md)                                                                                 | One root map; module `AGENTS.md` only for a distinct boundary; no `CLAUDE.md` adapter that masks nested discovery on the verified host |
| Tooling, workspace membership and execution | [Root manifest](../package.json), [Bun lock](../bun.lock), [mise pins](../mise.toml), [Turbo graph](../turbo.json)                                               | Project owns compatible tooling; no registry or orchestration wrapper                                                                  |
| Compiler settings and package boundaries    | [Root TypeScript options](../tsconfig.json), local [workspace config](../examples/typescript/tsconfig.json), [dependency rules](../.dependency-cruiser.mjs)      | Workspaces own their source, package exports and direct dependencies                                                                   |
| Quantity behavior and value types           | [Domain module](../examples/typescript/src/domain.ts)                                                                                                            | Immutable values; public [index](../examples/typescript/src/index.ts) and [behavior tests](../examples/typescript/test/index.test.ts)  |
| Package invariants                          | [Native package test](../test/package.test.ts), [APM projection test](../test/apm.test.ts)                                                                       | Local consistency only; fresh native installation still required                                                                       |

## Distribution and work flow

```mermaid
flowchart LR
  C[Marketplace catalog] --> P[Claude / Codex native package]
  P --> S[Adapted Skills + handbook]
  A[Maintainer APM provenance] -.->|Source comparison only| S
  R[Owner intent] --> N[Native scope check]
  N -->|Settled routine| I[Owning GitHub Issue]
  N -->|Substantive or research| X[Explore: external evidence]
  S --> X
  X -->|Research only| O[Evidence and stop]
  X -->|Unresolved intent| J[Grilling + brainstorming]
  X -->|Settled contract| I
  J --> I
  I --> W[Isolated candidate worktree]
  W --> V[Project checks + independent review]
  V --> PR[PR evidence / CI]
  PR --> D[Authorized integration]
  V -.-> T[Project regression test]
  T -.->|Cross-project evidence + review| E[Shared standard]
```

The Agent owns normal implementation, verification and recovery. The Owner
owns intent, budget, exceptional risk and final acceptance; the host owns native
tools/permissions; the repository owns checks. Neither instructions nor
installation prove model invocation. Publication, Workspace sync, deployment and
consumer acceptance remain separate. Explore investigates outside the existing stack and owns the joint discovery handoff. It does not implement research-only requests or repeat approved decisions. APM locks original source material in maintainer scratch; it is not a consumer method or a marketplace replacement and controls neither invocation nor native permissions.

Evidence stays in distinct classes: deterministic local gates, hosted checks,
installed/host behavior, named independent review, and Owner/business
acceptance. The handbook states the proportional-scope rule and the independent
acceptance target; Rill routes those outcomes but cannot inherently enforce
model compliance, the semantic correctness of an oracle, host permissions,
installed behavior or business acceptance. The instruction hierarchy is the
root map plus module `AGENTS.md` files; the [contributor instructions](../.github/CONTRIBUTING.md#verify-native-instruction-loading)
record the synthetic native loader test and the verified shadowing behavior of
a root `CLAUDE.md` adapter.

## Reference code and task graph

```mermaid
flowchart LR
  T[Workspace tests] --> I[Public index]
  I --> D[Quantity domain]
  B[Other declared workspaces] --> I
  R[Root package tests] --> P[Native plugin and provenance lock]
  M[Root mise verify] --> V[Turbo verify]
  V --> G[Root checks]
  V --> W[Workspace verify transit]
  W --> X[Local test / typecheck]
  X --> Y[Dependency transit hashes]
```

- The only business-like state is an immutable quantity value; its finite-positive
  validation and error construction have one private authority.
- A workspace exports its public index. Use canonical package-name imports with
  a direct dependency, devDependency or optionalDependency. Peer-only entries
  do not add Turbo dependency transit in the pinned version. Cross-workspace
  relative imports, private imports, undeclared siblings, production-to-test
  edges and cycles fail the native dependency graph check.
- Native Knip detects unused code/dependencies using package exports and default
  workspace discovery. There is no duplicated workspace entry roster.
- Turbo's scriptless transit propagates upstream hashes without serializing
  actual test/typecheck tasks. Root shared configuration and locks invalidate
  all relevant tasks. The seven fresh checks (both Gitleaks scans, EditorConfig,
  actionlint, zizmor, links and dependency audit) never use cached results.
- [CI](../.github/workflows/ci.yml) verifies exact PR head and commit messages;
  [CodeQL](../.github/workflows/codeql.yml) analyzes the native PR integration
  merge ref. Their evidence must not be conflated when the trees differ.

## Capability and state inventory

| Surface                                                                                   | State / contract                                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Portal and visual identity                                                                | Authoritative English README, translation mirror, [diagram](../assets/architecture.svg), shared plugin icon                           |
| Distribution                                                                              | Native version, manifests, shared Skill tree and license notices; APM source manifests/lock used only in isolated maintainer scratch  |
| Agent workflow                                                                            | Native host state and GitHub Issue/PR records; no Rill router service, workflow database or compulsory route for settled routine work |
| Reference domain                                                                          | Immutable quantity values, no persistence or side effects                                                                             |
| API/server, UI application, database/cache, authentication, runtime logging, retry engine | Not implemented or required; host/project owns applicable capabilities                                                                |
| Build and checks                                                                          | Native locks, Git hooks, local Turbo cache and CI results; no generated product artifacts                                             |

## Convergence decisions and checkpoint

| Decision                                 | Disposition                                                                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope-based native route                 | Settled tasks use direct execution; Explore uses an authorized native Advisor when available and hands evidence to adapted upstream methods; no duplicate discovery |
| Upstream source integrity                | Maintainer-only APM v1.0.1 frozen install and audit in isolation; no alternative consumer route                                                                     |
| Duplicate quantity checks                | Consolidated private validation; public errors and signatures retained                                                                                              |
| Explicit task and workspace rosters      | Replaced by native membership, generic verify/transit and local configuration                                                                                       |
| Duplicate tool pin and Knip entry config | Moved shared tsrs pin to root; native exports and defaults replace overrides                                                                                        |
| Parallel host Skill lists                | Shared native directory discovery; preserve host schemas, metadata and assets                                                                                       |
| Architectural drift                      | Native dependency rules and package contract tests; no custom validator runtime or third manifest                                                                   |
| Intentional projections                  | Keep localized portals and host-specific manifests; shared payload and common identity are authoritative                                                            |
| Proportional scope and oracle            | Classify core versus marginal before candidate criteria; define the target and oracle independently; keep evidence classes distinct in Issue and PR records         |
| Native instruction hierarchy             | Root map plus module `AGENTS.md`; no root `CLAUDE.md` adapter, because it masks nested discovery on Claude Code 2.1.358 as verified by a synthetic probe            |

See [deep modules and complexity](https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=complexity),
[Turbo task configuration](https://turborepo.dev/docs/crafting-your-repository/configuring-tasks)
and [native dependency rules](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md).
These constraints reduce variation only where there is a real caller and
verifiable contract.

The [engineering handbook](../plugins/rill/skills/rill/references/engineering.md)
owns shared policy; the owning GitHub Issue and PR own requirements, candidate
identity, evidence, review and recovery. The immutable fallback is
[v0.1.45](https://github.com/hughzadora/rill/releases/tag/v0.1.45). Do not treat
this map or a passing local package test as publication or consumer acceptance.

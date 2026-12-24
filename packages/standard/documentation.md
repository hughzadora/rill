# Documentation quality

This is the authoritative Rill guidance for creating or materially changing
product documentation. Keep documentation part of the product: a reader should
be able to understand, evaluate, install, configure and use the product without
reading its source. A maintainer should be able to find the relevant modules,
configuration authorities and engineering entry points without rebuilding the
repository map.

The templates beside this document are adaptable examples, not policy sources:
[README template](templates/readme.md) and
[repository index template](templates/repository-index.md).

## Before writing

- Identify the audience, their task, supported hosts/platforms, product boundary,
  and the observable result they need.
- Inspect the implementation and native host contract. Use one authoritative
  source for every public configuration and contract; link to it rather than
  copying a schema or maintaining duplicate values.
- Reuse current project decisions and documentation. Update affected instructions
  in the same change when behavior, installation, configuration, module ownership,
  security, recovery, or engineering entry points change.
- Separate verified behavior from goals, examples, maintainer-only operations,
  and unverified support. Never present aspirations or a green test as proven
  product quality.

## Product README

Lead with the product name, what it does, who it helps, its central benefit and
any material compatibility or trust limitation. Put the recommended installation
and first successful use near the top. Give the smallest working example, state
its expected result, and link to relevant help and recovery.

Explain capabilities through user outcomes. Group them by task and distinguish
supported, experimental, limited, and unavailable behavior. Place warnings next
to the instructions they affect. Use concise tables for real platform or option
comparisons. Keep advanced setup, architecture and contributor procedures later
in the document, using links or expandable sections for detail.

Add an explicit Table of Contents when the document's length or complexity makes
navigation useful. Keep product navigation distinct from a repository source
map. For a small repository, a concise Repository Structure section may be enough;
repositories with multiple applications, packages, substantial configuration or
nontrivial documentation need a root `INDEX.md`.

Every product README includes substantive **About** and **Acknowledgments**
sections (localized equivalents are allowed). About explains the product's
origin, purpose, maintainership or project boundary without repeating the
feature list or inventing claims. Acknowledgments credits material direct
third-party or upstream influences, what is reused or adapted, and links to
the authoritative source and required license notices. Where no material
upstream contribution exists, state that fact rather than inventing one.

Consolidate human-facing attribution into a canonical README section, not
a separate manually maintained registry. Link dependency manifests, lockfiles
and pinned source references instead of duplicating their versions. Keep
mandatory legal notices, license files and specific upstream adaptation
evidence; mirror reader-facing credit and headings in translated READMEs.
Verify nonempty sections and valid links using native project checks.

## Installation and recovery

Document the supported distribution and exact commands. Explain prerequisites,
version selection, scope, expected output, integrity checks, update behavior,
conflicts and rollback. Commands must match the host's current native interface
and published artifacts. Treat downloads and archives as untrusted until their
provenance and digests pass. Use isolated configuration for verification; never
alter a real installation when a disposable one suffices.

For agent plugins, distinguish the published release archive from any source
checkout used by maintainers. Document the actual marketplace/catalog fetch
behavior and cache paths: a marketplace may require access to a public source
repository even when its plugin archive comes from a release. Do not claim source
access isolation unless native controls enforce it. Preserve data during supported
replacement and describe historical rollback only when the documented distribution
path supports it; state recovery gaps plainly.

## Configuration contract

Document only configuration that exists in implementation or a supported native
host contract. For each applicable setting, state:

- its purpose and exact file or native settings entry point;
- supported host/platform and scope;
- required or optional status, type, accepted values and actual default;
- precedence, merge behavior and reload/restart requirements;
- a minimal working example and expected behavior;
- common invalid-value, version and conflict failures with recovery; and
- security and privacy implications.

Present the minimum working configuration first. Separate alternative hosts and
advanced settings into focused sections or guides. If the product needs no
configuration, say so. Do not invent keys, expose credentials, or duplicate an
authoritative schema. Link to its source and describe user-visible consequences.

## Usage and technical depth

Show practical examples that reflect supported behavior. Cover errors and
recovery where they affect the user journey. Explain architecture only to the
depth needed for a user's decision; keep module ownership, build internals and
maintainer commands in the repository index or development guide.

Support GUI and web applications, CLIs, SDKs, libraries, MCP servers, plugins
and agent Skills. Choose examples and acceptance evidence appropriate to the
product rather than forcing one format on every project.

## Repository index

A root `INDEX.md` is the canonical human-readable map when a repository has
multiple apps/packages, meaningful configuration authorities or substantial
documentation. For each important entry, show its path, responsibility and when
to use it. Include product/docs entry points, major modules, configuration
contracts, agent instructions, verification/build/release commands, security and
recovery, contribution guidance and issue tracking where applicable.

Link real paths and explain ownership boundaries. Keep the map selective; do not
inventory every file, duplicate architecture documents, or create a parallel
metadata registry. Link `INDEX.md` from both language READMEs and agent
instructions. For smaller repositories, keep a concise Repository Structure
section in the README instead.

## Review and verification

- Verify statements against implementation, native host behavior and the
  published release selected by the task.
- Check headings, anchors, relative links, images, code fences, tables and
  expandable sections. Render on the target host when appearance or navigation
  matters; inspect light and dark modes where applicable.
- Execute documented commands in a disposable consumer environment, including
  invalid configuration, version mismatch, installation conflict and recovery
  cases relevant to the supported contract.
- Check language mirrors for semantic equivalence and aligned runnable commands.
- Verify index paths and responsibilities against the current repository.
- Inspect the exact release package to ensure referenced static Skill resources
  are included and resolvable without development-source access.
- Report what the evidence proves, what remains unverified, and any skipped
  checks. Do not claim product acceptance from source inspection or smoke tests.

Keep scope proportional. Fix material inaccuracies and broken required journeys;
leave confirmed nonblocking polish alone under the portable engineering policy.

## Delivery metrics and presentation

Compare rendered badges, section order, navigation and mirror links with
the baseline before accepting a restructure. Record intentional changes.

Use existing delivery evidence only. Count routine resume-only messages,
distinct blocking events after deduplication and product decisions separately
(`routineResumePrompts`, `blockingInterruptions`, `productIntentDecisions`).
Measure `waitingMinutes` only from paired timestamps, excluding overlaps.
Keep corrective `ownerInterventions` separate. Unknown values are null,
including elapsed time. Absent new fields in older reports mean unknown.
Never sum revisions or infer cost. No transcript collection.

## Evidence schema migration

Schema majors are independent of the release tag. The unversioned v1 reader
and legacy gate remain available for N-1 consumers. Add optional data in
`extensions` on the report or a row. Never put authority there. Breaking
changes require a new schema major, migration fixtures and a full major
of deprecation before removing an older reader. Reject unknown majors.
Upgrade the reader first. Pin the released tarball and verify its digest
against the release assets before installing with a frozen lockfile.

For v2 supply `checkEnvelope(report, policy, stage, verifiedReviews)`.
Both inputs name the same full Git object ID as `candidate`. The report
uses `schemaVersion: 2` and maps each outcome to candidate, status and
nonempty evidence references. Keep the policy outside the submitted report.
Map each required name once to local, external or independent. Derive counts
from the returned required and passed values. Every required outcome needs
a matching row. Local gates always pass before transport. Only explicit
external delivery, hosted checks or mandatory review can await verification
in draft. Only strict acceptance permits landing.

Default to solo execution. Add independent only under a named contract or
risk clause. From a trusted native source verify reviewer eligibility,
identity, current approval and candidate before supplying a Map keyed by
outcome with candidate, author, reviewer, source, kind independent and
verdict PASS. Never populate it from PR-authored JSON or Advisor review.
The comparator cannot authenticate supplied data. Keep privileged queries
separate from untrusted code. Preserve all native checks including Why/How,
presentation, security, core roles and recovery after migration.

Consumer tools use the released defaults or stable compatible pins with
`versionReasons` keyed by tool and native verification. Pass additional
profile-to-tool arrays as argument four of `checkCoreToolchain`, with
observed profiles in argument three, and the versions the project owns with
their reasons as argument five. Legacy explicit overrides remain binding.
Do not substitute core identities. Roll back reader and writer together with
the previous lockfile and rerun the original checks.

## Consumer policy

A consumer policy is the project's own registry of what it must prove. It
carries the outcome registry, the applicability profiles, the tool versions
the project owns and the commit body sections it requires. The Standard
supplies the inherited core identities and validates identity, presence and
justification. It never prescribes an outcome name, an outcome count, a
profile name, a deferrable row name or an exact upstream version.

```json
{
  "schemaVersion": 1,
  "outcomes": {
    "build": { "kind": "local", "check": "bun run build" },
    "hosted-checks": {
      "kind": "external",
      "check": "hosted ci",
      "deferrableInDraft": true
    },
    "peer-inspection": {
      "kind": "independent",
      "check": "a second pair of eyes on the candidate",
      "reason": "the owning contract requires one"
    }
  },
  "profiles": { "erp-runtime": { "tools": ["typescript"] } },
  "tools": {
    "typescript": {
      "version": "5.9.2",
      "reason": "the project needs the stable line"
    }
  },
  "commitBodySections": ["Why", "How"]
}
```

Supply it to `checkConsumerPolicy(policy, inherited)`. The result reports the
outcome count, the owned tool versions, the applied profiles, the commit
sections and the deferrable rows. `policyToOutcomeMap(policy)` derives the
outcome map a delivery gate compares against, and `deliveryPolicyFrom(candidate,
policy)` builds the trusted policy for `checkEnvelope`.

Rules the Standard keeps:

- every outcome names an executable check, and no two outcomes claim the same
  check;
- a local outcome always passes before transport and cannot defer in draft;
- an independent outcome states why the contract requires it;
- an owned tool version states its reason and keeps the inherited identity;
- a project-defined profile resolves without any Rill change.

Keep the policy outside the submitted report, exactly like the delivery
policy, so a candidate cannot widen or narrow its own required set. Store
optional consumer data under `extensions`; it carries no authority.

An owned tool version replaces the exact-pin demand for that tool alone. The
inherited default stays a recommendation, so an upstream release no longer
forces a Standard release or a consumer edit. `checkDeliveryGate` accepts the
rows a consumer may defer as its sixth argument; the default keeps the
historical names for N-1 consumers.

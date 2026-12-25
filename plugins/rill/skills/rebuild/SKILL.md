---
name: rebuild
description: Replace an explicitly approved subsystem or product in a clean construction room and one isolated candidate. Prove retained inputs, verified fallback, caller migration and absence of tracked, generated or runtime legacy contamination.
---

# Rebuild

Use only for an approved replacement, not a routine refactor. Read the [engineering handbook](../rill/references/engineering.md). Read [redesign from first principles](../rill/references/pstack/principle-redesign-from-first-principles.md) in full before design. A fallback preserves a reference, not the target architecture. These are checkpoints within one isolated candidate, not permission to deliver broken intermediates.

## Design the target and account for the baseline

1. Reconcile the owning Issue, latest decisions, consumers, observable journeys, compatibility, threats and data recovery. Separate whole-product scope from explicitly bounded subsystem paths. Preserve unrelated work. Resolve breaking contracts before implementation.
2. Define the target from the currently approved Rill/native standard and actual
   upstream requirements, independently of the old tree. Distinguish real
   product/domain contracts, data, source evidence and required safeguards from
   obsolete engineering process artifacts: old packages, schemas, handwritten
   duplicate handbooks or checkers. Adopt current native configuration and
   upstream-required files rather than preserving a historical pseudo-standard.
   Map target ownership in the Issue: public and developer entry points, data
   boundaries, project portal and documentation, configuration, dependencies,
   build commands, hooks, CI, packaging, version and release. For each capability
   name the native mechanism, responsible owner and observable acceptance.
   Include names, aliases and flags not represented by files.
3. Capture a native Git tree independently from the approved baseline (`git
   ls-tree -r --full-tree -z <baseline>`). For a whole product include every
   tracked path, including dotfiles, generated assets and locks. Never derive the
   baseline from the replacement. Map every scoped item exactly once: remove with
   reason, replace with named targets, or retain with explicit authority and
   rationale. A required notice, persisted contract, real domain content or
   upstream-required file can merit retention; mere existence or a legacy checker
   cannot. Compare the whole actual candidate tree and package output with this
   independent target, not only a historical snapshot and a fixed retired-path
   list.
4. Identify callers before retiring anything. Use the project's native checks for
   every mandatory outcome and identify real evidence, including negative cases
   that prove retired packages, configuration, schemas, commands, aliases and
   stale instructions cannot be loaded by any active caller, clean install or
   runtime. A legacy check that stays green around the obsolete contract is false
   confidence. Missing scope, unchecked callers or undocumented retention blocks
   the affected replacement.

## Verify the fallback

Confirm the authorized remote, exact baseline SHA, tag and release integrity. In a fresh isolated clone verify `git rev-parse <tag>^{commit}` matches the approved SHA, then exercise the old installation and recovery route. Record tag, commit and recovery procedure. Never move an existing tag or infer permission to publish one. Stop removal if the checkpoint fails or destructive authority is missing. A code tag cannot undo a data migration: test separate backup, restore and compatibility paths on disposable data.

## Prove a clean construction room before writing code

An isolated Git worktree preserves history and branch safety; it does not
guarantee clean build inputs, independent host configuration or a clean
installed consumer. Do not begin implementation, dependency installation or
builds until the authorized construction scope is free of unexplained inputs.

1. Keep the verified baseline and user working directories untouched. Establish
   one task-owned branch/worktree for the final candidate. For whole-product
   replacement, construct in a new empty, task-owned directory and materialize
   only the explicitly retained baseline files. A native
   `git archive <baseline> <approved-retained-paths>` is one way to copy exact
   committed inputs; compare the resulting inventory with their expected
   paths, modes and identities. If nothing is approved for retention, leave
   the room empty rather than exporting the whole baseline. Account for submodules, symlinks, archive
   exclusions and externally stored data separately. For a subsystem, isolate
   the replacement's construction boundary while keeping unrelated code and
   public contracts intact. Integrate into the one task candidate; no second
   delivery branch or in-tree archive of the old implementation.
2. Before construction, inventory the actual room, not just the Git tree. For
   a Git checkout, use the native commands from its root (limit path scope
   when appropriate). In a non-Git construction directory, inspect the native
   filesystem listing including hidden files, directories and symlinks without
   following links or leaving the authorized boundary.
   - `git status --porcelain=v1 -z --untracked-files=all`: index and worktree.
   - `git ls-files --others --exclude-standard -z`: untracked files.
   - `git ls-files --others --ignored --exclude-standard -z`: ignored files.
   - `git clean -ndx` is a read-only diagnostic, not authorization to clean.

   Identify old build/output directories, package installations, generated
   sources and configuration, caches, links to other trees and unexpected
   files. Inspect paths and ownership, not private contents. Only approved
   retained repository files may enter before the gate; install locked
   dependencies afterwards in the clean room. No copied old dependency directory, generated
   output, cache, secret, old configuration or mutable data may be inherited
   implicitly. Preserve authorized persistent data separately and use
   disposable fixtures for migration.

3. Prove the execution boundary too. Verify the actual resolved toolchain,
   lockfiles, executable/module paths, project and host configuration roots,
   symlink targets and build/cache locations. A linked worktree can share Git
   configuration and agent/project settings; a standalone checkout can still
   inherit ancestor settings or a stale global executable. Use native,
   task-owned isolated profiles and build/cache roots when relevant, without
   copying credentials or changing global settings. Obtain a cold baseline
   with no reused build-result cache or old installed outputs; verified
   immutable dependency downloads may be reused only through the locked
   package-manager path.
4. Record the clean-room identity, allowed retained inputs, actual inventory
   comparison and excluded state in the owning Issue before constructing.
   If the room contains an unexplained survivor, a shared mutable input or
   an unresolved caller/dependency, stop the affected construction path and
   create or repair the isolated room. Never clean an original or unrelated
   checkout, delete shared caches, force-remove worktrees or reset a branch to
   obtain a clean report. Use an empty new room rather than repeatedly debugging
   a contaminated one. Preserve all mandatory gates.

## Replace and migrate

In the one isolated candidate, integrate the clean construction output and
retire only authorized old internals. Preserve behavioral coverage. Build to the
approved boundaries, move every caller and retire obsolete flags, configuration,
aliases, tests of private internals and stale documentation together. Do not
archive an implementation in-tree, rename it as a replacement or leave a wrapper
selecting the old path. A temporary compatibility route needs explicit scope,
an owner and a removal condition.

## Prove structure and behavior

Before draft transport and again on the exact landing candidate:

- Capture the actual candidate tree independently using the same native inventory.
  Compare paths, modes and object IDs against the baseline and approved
  dispositions. Reject unexplained survivors, missing replacements, unchanged
  objects claimed as rewrites and copied retired blobs under different names.
  Inspect Git rename/copy detection and near-copy diffs semantically. Neither a
  changed byte nor a similarity threshold proves a rewrite. Search actual
  source, configuration, manifests, docs and dependency/caller graphs for
  retired entry points; distinguish deliberate negative tests or historical
  notices from active callers. Reject a fixed retired-path list or historical
  snapshot check as sufficient whole-target proof; validate every tracked path
  and installed file against the independent target. Historical evidence
  belongs in native GitHub/PR records or explicitly necessary recovery
  artifacts, not active engineering policy.
- Repeat the worktree and ignored/untracked inventory after the clean build.
  Reconcile newly generated artifacts with the build outputs; an ignored
  file may still enter a package. Build from the exact committed candidate in
  a new standalone checkout or verified archive, with frozen installation
  and cold build outputs. Enumerate the actual package/archive and installed
  files using the project's native packaging tools. Compare against the
  approved public contents, including executable modes, links, resources and
  licenses; no copied old generated file, undeclared runtime input or retired
  internal may ship. Do not equate a clean Git status or successful package
  compilation with a clean installed product.
- Exercise the new artifact in a fresh isolated native consumer, not its
  source checkout. Verify the resolved executable, package/module, host
  profile and version before claiming a pass. Prove removed commands, APIs,
  flags, configuration and stale callers are absent or reject real
  invocations, and retained journeys still work through the public entry.
  Separately test upgrade from the verified fallback with representative old
  outputs/configuration present, interruption/recovery and rollback on
  disposable state. The upgrade must not silently resolve an old executable
  through PATH, a legacy module/configuration path or a reused generated
  artifact. If the old input is intentionally retained, verify its approved
  compatibility contract instead.
- Where contamination could mask a result, seed a known retired tracked or
  ignored artifact, old package/config/schema/handbook/checker, stale
  cache/executable or old caller in disposable verification, as applicable.
  Show the relevant native inventory, package comparison or invocation check
  rejects it, then show the clean candidate passes. A legacy check staying green
  does not disprove rejection. No new generic scanner or control plane is
  required. Capture actual commands, exact candidate/tree and artifact identity,
  observed rejection, recovery and limitations in the PR. Structural
  verification is local and mandatory; it cannot substitute for integrated
  [phase acceptance](../phase-acceptance/SKILL.md), hosted verification or
  required review.

Before landing, stop a failed candidate and preserve the fallback. After landing use a protected corrective PR from the current default branch, with the fallback as reference. Never reset the default branch. Verify code and data recovery separately.

Native references: [Git worktrees](https://git-scm.com/docs/git-worktree),
[working-tree inventory](https://git-scm.com/docs/git-ls-files),
[non-destructive clean preview](https://git-scm.com/docs/git-clean) and
[archive/export attributes](https://git-scm.com/docs/git-archive). Use the
project's maintained package/build tools rather than creating a universal
cleanup or inventory runtime.

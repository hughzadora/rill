---
name: rebuild
description: Replace an explicitly approved subsystem or product in one isolated candidate with verified fallback and caller migration.
---

# Rebuild

Use only for an approved replacement, not a routine refactor. Read the [engineering handbook](../rill/references/engineering.md). Read [redesign from first principles](../rill/references/pstack/principle-redesign-from-first-principles.md) in full before design. A fallback preserves a reference, not the target architecture. These are checkpoints within one isolated candidate, not permission to deliver broken intermediates.

## Design the target and account for the baseline

1. Reconcile the owning Issue, latest decisions, consumers, observable journeys, compatibility, threats and data recovery. Separate whole-product scope from explicitly bounded subsystem paths. Preserve unrelated work. Resolve breaking contracts before implementation.
2. Map target ownership in the Issue: public and developer entry points, data boundaries, project portal and documentation, configuration, dependencies, build commands, hooks, CI, packaging, version and release. For each capability name the native mechanism, responsible owner and observable acceptance. Include names, aliases and flags not represented by files.
3. Capture a native Git tree independently from the approved baseline (`git ls-tree -r --full-tree -z <baseline>`). For a whole product include every tracked path, including dotfiles, generated assets and locks. Never derive the baseline from the replacement. Map every scoped item exactly once: remove with reason, replace with named targets, or retain with explicit authority and rationale. A required notice or persisted contract can merit retention; mere existence cannot.
4. Identify callers before retiring anything. Use the project's native checks for every mandatory outcome and identify real evidence, including negative cases for retired interfaces. Missing scope, unchecked callers or undocumented retention blocks the affected replacement.

## Verify the fallback

Confirm the authorized remote, exact baseline SHA, tag and release integrity. In a fresh isolated clone verify `git rev-parse <tag>^{commit}` matches the approved SHA, then exercise the old installation and recovery route. Record tag, commit and recovery procedure. Never move an existing tag or infer permission to publish one. Stop removal if the checkpoint fails or destructive authority is missing. A code tag cannot undo a data migration: test separate backup, restore and compatibility paths on disposable data.

## Replace and migrate

In the isolated candidate, retire only authorized old internals. Preserve behavioral coverage. Build to the approved boundaries, move every caller and retire obsolete flags, configuration, aliases, tests of private internals and stale documentation together. Do not archive an implementation in-tree, rename it as a replacement or leave a wrapper selecting the old path. A temporary compatibility route needs explicit scope, an owner and a removal condition.

## Prove structure and behavior

Before draft transport and again on the exact landing candidate:

- Capture the actual candidate tree independently using the same native inventory. Compare paths, modes and object IDs against the baseline and approved dispositions. Reject unexplained survivors, missing replacements, unchanged objects claimed as rewrites and copied retired blobs. Inspect Git rename/copy detection and near-copy diffs semantically. Neither a changed byte nor a similarity threshold proves a rewrite.
- Check installed package contents, portal links, toolchain, CI, references and caller behavior. Exercise fresh installation, build, use, upgrade, failure, interruption and rollback. Prove removed commands, APIs and configuration are absent or reject actual invocations. Prove retained journeys still work through public entry points.
- Record the comparison, failures, fixes and current evidence on the PR. Structural verification is local and mandatory; it cannot substitute for integrated [phase acceptance](../phase-acceptance/SKILL.md), hosted verification or required review.

Before landing, stop a failed candidate and preserve the fallback. After landing use a protected corrective PR from the current default branch, with the fallback as reference. Never reset the default branch. Verify code and data recovery separately.

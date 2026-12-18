---
name: rebuild
description: Replace an approved subsystem with verified recovery.
---

# Rebuild

Use only when the owning Issue authorizes replacement. Read its complete
body/comments and linked PR evidence. Preserve data and unrelated work. Define
observable behavior, migration, recovery and compatibility before destructive
code removal.

1. Verify repository, branch, exact fallback commit/tag and recovery
   procedure. A Git tag cannot restore migrated data.
2. Inventory callers, public contracts, tests, configuration and obsolete
   references.
3. Replace the subsystem and migrate callers in one isolated candidate; do not
   land broken intermediate states.
4. Remove obsolete implementation/configuration/references unless the owning
   contract explicitly requires temporary compatibility.
5. Run all mandatory quality gates and relevant end-to-end/failure/recovery
   tests. Inspect final diff and exact SHA.
6. Deliver through a PR; do not push directly to default. Merge method follows
   actual repository capability and authorization. Rulesets/Auto-merge are
   optional.

Failure discipline: each retry must test a new hypothesis. After two
unsuccessful same-cause attempts, stop that path, reassess and choose another
approach or document the blocker. Continue independent work. Never bypass data
safeguards or mandatory gates.

Report exact fallback, candidate SHA, caller migration, verification,
limitations and recovery instructions. Do not declare rebuild complete until
the accepted replacement is actually delivered.

---
name: rebuild
description: Replace an explicitly approved subsystem or product in one isolated candidate with verified fallback and caller migration.
---

# Rebuild

1. Confirm replacement scope, compatibility constraints and acceptance in the owning Issue. Inventory the baseline from Git, including entry points, callers, configuration, data, hooks, CI, docs and packaging. Map each scoped item to removal, replacement or explicitly justified retention.
2. Verify a permitted fallback tag resolves to the baseline SHA and test recovery before removal. Stop dependent work if the checkpoint or destructive authorization is missing. Provide separate data recovery for migrations.
3. In one isolated candidate implement the target structure, migrate callers and retire obsolete paths. Preserve unrelated work. Compare actual trees and inspect renames, copies and remaining references against the approved dispositions.
4. Exercise clean installation, user journeys, invalid inputs, removed entry points, migration and rollback. Apply the [engineering handbook](../rill/references/engineering.md) to the exact candidate. Record unresolved gaps and recover through a protected corrective change if needed. Never reset the default branch.

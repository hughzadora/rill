# Example workspace

This private workspace (`@rill/typescript-example`) is the repository's native
behavioral reference. It is disposable example product code, not policy; the
[engineering handbook](../../plugins/rill/skills/rill/references/engineering.md)
and root [AGENTS.md](../../AGENTS.md) still apply.

- Public entry: [`src/index.ts`](src/index.ts) exports the quantity API and
  `QuantityError`. [`src/domain.ts`](src/domain.ts) owns immutable quantities,
  positive-finite validation and normalization. [`test/index.test.ts`](test/index.test.ts)
  owns behavior and invalid-input coverage.
- Run `bun run test` and `bun run typecheck` from this directory; the root gate
  runs the workspace through [Turbo](../../turbo.json). Keep the public API,
  error messages and invalid cases observable, and update tests with behavior
  changes.
- Import only through the workspace package name and declared dependencies. No
  cross-workspace relative edges, private paths or runtime state; the root
  dependency and Knip checks enforce those boundaries.

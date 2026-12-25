# AGENTS.md

Rill is a native-first, agent-driven engineering standard distributed as one
Claude Code and Codex marketplace plugin, with a small Bun reference workspace.
It is policy and adapted Skills, not an agent runtime. The
[engineering handbook](plugins/rill/skills/rill/references/engineering.md) owns
the shared outcome policy, including proportional scope, independent target and
acceptance evidence. Durable user preferences, authority and routing live in the
host's global instructions; this file is only the repository map.

## Authoritative sources

- [README](README.md) (portal; [Simplified Chinese mirror](README.zh-CN.md)) and
  [architecture](docs/architecture.md) map the product and boundaries.
- [Contributor instructions](.github/CONTRIBUTING.md) own adoption, native
  instruction-loading verification, package checks and the release procedure.
- [Skills](plugins/rill/skills/) contain the complete adapted methods; the
  [catalog](.claude-plugin/marketplace.json) and both plugin manifests under
  `plugins/rill/` define distribution. Do not duplicate their policy here.
- The [reference workspace](examples/typescript/AGENTS.md) owns its local
  contract. The owning GitHub Issue body and comments own requirements,
  approved decisions and acceptance; linked PRs own candidate evidence,
  limitations and recovery.

## Native commands and gates

Run at the repository root with the pinned toolchain:

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

`bun run contract:test` runs the focused native package contract. `mise run
verify` is the full local gate; hosted checks and required review bind to the
exact PR head. Add tooling or a gate only for a demonstrated gap a maintained
native mechanism cannot cover; no extra runtime, generator, registry or
universal allowlist.

## Boundaries

- Hosts load this `AGENTS.md` natively. Do not add a `CLAUDE.md` compatibility
  adapter here; it masks nested native `AGENTS.md` discovery on the verified
  host. Add a module `AGENTS.md` only for a genuinely distinct local boundary.
- APM files are maintainer-only upstream provenance in isolated scratch, never
  a consumer installation route. Preserve upstream method logic, resources and
  notices; change Rill-specific adaptations only with evidence.
- Published tags and release assets are immutable. Never publish, deploy,
  change credentials or protected settings, or edit live host instructions
  without separate authority. Native permissions remain authoritative.
- Report observed host/version, candidate identity, actual commands and
  outcomes, limits and unverified items. A green local or hosted check does not
  establish the target, independent review, installed behavior or business
  acceptance.

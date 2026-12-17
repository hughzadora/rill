# Rill

Rill gives Claude Code a portable production baseline: handle bounded work
directly, research unfamiliar capabilities before building, and verify actual
product outcomes with consistent, proportionate quality gates. It targets
repeatable pure-agent and solo-agent delivery, not bespoke process per project.

## Install

```sh
claude plugin install rill --marketplace https://github.com/hughzadora/rill.git
```

## Use a skill

- **Engineering work:** `/rill:rill Add pagination to this endpoint and run
  the relevant checks.`
- **Brainstorm a material product decision:** `/rill:brainstorming Help
  explore the direction for this feature.`
- **Stress-test a decision:** `/rill:grilling Stress-test this plan for a new
  public API.`
- **Rebuild a subsystem:** `/rill:rebuild Replace the billing subsystem with
  the approved target design; preserve a recovery tag and remove old
  references.`
- **Compare a visual design:** `/rill:visual-companion Show two layouts for
  this settings page.` Open the returned keyed URL from the SSH/Tailscale
  client browser.

The `rill` skill is the default entry point. Brainstorming and grilling are
optional and do not require process approval. Rebuild is for issue-scoped
subsystem replacements. Visual Companion starts a LAN listener on `0.0.0.0`;
its keyed URL prefers Tailscale IPv4 so the SSH client browser can reach it.

Each skill includes its focused guidance and supporting references. The
repository's own instructions define project scope and required checks.

## Development

Load a checkout for one Claude Code session with:

```sh
claude --plugin-dir ./plugins/rill
```

The repository's root [README](../../README.md) covers setup
and its [security policy](../../.github/SECURITY.md) documents trust boundaries.

Rill is MIT licensed. Adapted upstream guidance and its notices are listed in
the [attribution register](skills/rill-heritage/references/register.json).

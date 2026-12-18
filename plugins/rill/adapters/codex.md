# Codex adapter

- Start with the installed Rill plugin and invoke its main engineering Skill
  from Codex's native Skills interface. Do not assume Claude Code slash-command
  syntax, hooks, MCP servers or plugin-directory paths.
- Codex supplies the current session's tools, sandbox, network policy and
  approval controls. Inspect actual capabilities before consequential work.
  Never change sandbox or approval settings, escalate permissions or bypass a
  native denial to complete a task.
- Use Codex's native user-interaction mechanism only when the Action Workflow
  requires a material Owner decision. Routine implementation choices and
  authorized GitHub delivery do not require confirmation.
- Use the GitHub connection or CLI actually available in the session. Verify
  repository identity, account permissions, branch protections and exact
  candidate SHA before consequential writes. Never self-approve, push directly
  to protected main or bypass required checks.
- Keep consumer sessions within the consuming project's own sources and native
  boundaries. Rill's Marketplace source is a public GitHub repository;
  installation does not prove source isolation.
- For GitHub Actions work, invoke the installed `rill:github-actions` Skill.
  It owns workflow architecture, security, runtime/action upgrades, CI-minute
  conservation and recovery. Invoke local `gh act` only when the Owner
  explicitly requests it; never run it automatically and never treat it as
  hosted CI.

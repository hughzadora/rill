# Codex adapter

- Use the installed Rill plugin and its Skills from Codex. Start with the main
  Rill Skill and invoke focused Skills only when relevant. Do not assume Claude
  Code slash-command syntax, hooks, MCP servers, or plugin-directory paths.
- Codex supplies the current session's tools, sandbox, network policy, and
  approval controls. Inspect actual capabilities before consequential work.
  Never change sandbox or approval settings, escalate permissions, or bypass a
  native denial to complete a task. Distinguish a confirmed native denial from
  advisory text or an unavailable tool.
- Use Codex's native user-interaction mechanism only for material Owner
  decisions. Routine implementation choices, GitHub Issues/PRs, CI retries,
  routine merges, and versioned releases remain within the Owner's standing
  authorization when the repository and task authorize them.
- Read the complete owning Issue and comments, then linked PR conversation,
  review submissions and unresolved threads before starting or resuming. Reconcile
  later Owner decisions. Issues own requirements and authorization; PRs own
  implementation and delivery evidence.
- Use the GitHub connection or CLI actually available in the session. Verify
  repository identity, permissions, branch protections and exact candidate SHA.
  Never self-approve, push directly to protected main, or bypass checks.
- For authorized routine delivery, use protected squash auto-merge with an
  exact-head guard after required checks and any independent review required by
  the owning Issue or applicable host risk policy are complete. Do not treat CI,
  self-review, or Advisor consultation as independent review.
- Keep consumer sessions within the consuming project's own sources and native
  boundaries. The public Rill repository remains remotely readable; plugin
  installation and marketplace cache do not prove source isolation.

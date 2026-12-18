# Claude Code adapter

- Start with `/rill:rill` from the native command menu. Use Claude Code's
  installed Skills and native tool interface; do not invoke the active Skill
  recursively or preload the set.
- `/rill:grilling` is user-invoked only. Never invoke it unless the user asks for
  a plan stress test. If a required Skill is missing or denied, report that
  limitation; reading its file is not invocation.
- Use Claude Code's native `AskUserQuestion` only when the Action Workflow
  requires a material Owner decision. Ask one decision at a time and state the
  exact target, impact and budget. Routine implementation choices and
  authorized GitHub delivery are not questions for the Owner.
- Inspect the actual session's tools, sandbox, filesystem and network controls
  before consequential work. Do not infer permissions from prompts, settings
  files that are not active, role names or worktrees. Never change protected
  settings or bypass a native denial.
- Use independent review when required by the owning Issue or applicable host
  risk policy. The review must inspect the exact candidate; self-review and
  hosted CI are not substitutes.
- For headless GitHub work, prefer native non-interactive `gh` commands and
  structured output. Optional `gh poi`/`gh grep` may assist cleanup/search;
  inspect `gh poi --dry-run` before cleanup and narrow `gh grep --include`.
  Never invoke TUI extensions such as `gh-dash`. The host has `gh act` v0.2.99
  installed, but invoke it only when the Owner explicitly requests local Actions
  simulation; never auto-run it. It is not hosted CI.

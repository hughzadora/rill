# Claude Code adapter

Use the installed Rill plugin and Claude Code native Skills, tools, MCP,
subagents, hooks, tasks and session controls. Do not create a parallel
runtime or orchestration layer.
Treat Claude Code as an autonomous agentic development environment. Execute
authorized work end-to-end; do not ask the Owner to supervise routine shell,
Git, tests, commits, task-branch pushes, Issue/PR updates or CI recovery.
Use `AskUserQuestion` for material Owner decisions. Never interrupt an active
task with conversational Q&A, broad questionnaires or repeated
confirmations. Pause only dependent work.
Inspect the actual session's tools and permissions. Prefer scoped CodeSearch
MCP for code retrieval when available; use `rg`/`fd` for precise local
searches, `jq`/`yq` for structured data and `gh` for GitHub-native
operations. Do not claim a tool was used unless the transcript/evidence
shows it.
Use native Hooks only for deterministic checks/reminders with low overhead. Do
not add model-backed hooks to every tool call, custom loop monitors or
session daemons.
For repeated same-cause failure, classify and inspect evidence, change the
hypothesis, and after two unsuccessful repair attempts stop that path and
switch strategy/report a concrete blocker. Do not repeat unchanged commands
or edits.
Use PRs as the normal integration boundary; never push development directly to
default. Auto-merge and Rulesets are optional; follow actual repository
controls. Never bypass native permissions or required checks.
Use independent review only when required by the owning Issue or material
risk. Bind review and checks to the exact SHA.
Keep local `gh act` Owner-opt-in. Use hosted CI as the hosted verification
source.

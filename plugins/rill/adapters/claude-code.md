# Claude Code adapter

Use the installed Rill plugin and Claude Code native Skills, tools, MCP,
tasks,
sessions, compaction, hooks and permission controls. Do not create a
parallel
runtime or orchestration layer.
Execute authorized work autonomously through verified delivery. Do not ask
the
Owner to supervise routine commands, inspect logs, approve ordinary edits or
confirm progress.

- Use `AskUserQuestion` for material Owner decisions. Never interrupt active
  work with conversational Q&A, open-ended questionnaires or repeated
  confirmation. Bundle independent decisions and pause only dependent work.
  Discover the current session's actual tools/MCPs and permissions. Inspect
  the
  consumer repository's manifests, lockfiles, scripts, CI, Git hooks and local
  configuration to identify its existing capabilities. Choose tools based on
  fit, speed, reliability and actual availability. Do not prescribe a fixed
  MCP list or force Rill's product frameworks onto a consumer. Inherit
  the installed Standard's common and applicable core tools; extend, never
  substitute. Discover once and reuse the findings.
- Prefer Claude Code native task/session/compaction behavior. Use Hooks only
  for narrow deterministic invariants with a material benefit. Never install a
  broad PreToolUse hook, a blocking startup/prompt hook, a per-tool model
  judge,
  or a custom retry/workflow runtime. Generic bootstrap/reminder hooks must
  fail open; only a precisely scoped safety invariant may block.
- Classify failures and inspect evidence. Every retry must add evidence or
  change a material hypothesis. After two unsuccessful same-cause repair
  attempts, stop that path and switch strategy or report a concrete blocker.
  Continue independent work and never weaken mandatory gates.
- Use task branches and PRs as the normal integration boundary; never push
  development directly to default. Auto-merge and Rulesets are optional.
  Follow
  actual repository controls and supported merge methods.
- Apply the same mandatory engineering outcome floor in solo-agent and
  multi-agent modes. Architect is optional. Independent review applies only
  when required by the owning contract or material risk and must inspect the
  exact SHA.
- Never bypass native permissions, required checks or review. Do not claim
  completion until actual deliverables, mandatory checks, acceptance evidence
  and authoritative records are complete.

For an uncertain outward action, use `AskUserQuestion` before execution
only for unresolved authority. Offer the exact target and effect or defer.
This choice cannot grant tool permission or convert an Auto mode denial
into approval. If the classifier is unavailable or denies an action, retain
the native result and follow the main Skill continuity checkpoint. Request
only the specific host decision or service recovery still needed.

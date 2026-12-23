# Claude Code Hook Design

## Decision

Rill ships one narrowly scoped native `Stop` hook. It prevents the main agent
from ending a turn while native delegated agent/workflow/MCP work is still
active. It does not run tests, judge quality, inspect transcripts or manage
workflows.

No SessionStart, Setup, UserPromptSubmit, PreToolUse, PostToolUse,
TaskCreated,
TaskCompleted, TeammateIdle, prompt or agent hook is installed by the Rill
plugin. Consumer projects may configure project-native gates where their
actual
commands and contracts are known.

## Upstream patterns inspected

- [Claude Code Hooks reference](https://code.claude.com/docs/en/hooks)
- [Superpowers pinned SessionStart hook](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/hooks/hooks.json)
- [Matt Pocock pinned Git guardrails Skill](https://github.com/mattpocock/skills/blob/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/skills/misc/git-guardrails-claude-code/SKILL.md)

| Source                     | Upstream design                                                                                                                                                                     | Rill decision                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Superpowers brainstorming  | SessionStart bootstrap loads project context and can delay the first prompt until synchronous hooks finish.                                                                         | Do not adopt: Rill Skills are already installed/discoverable; there is no required bootstrap work that justifies delaying startup.                                                 |
| Matt Pocock Git guardrails | Narrow PreToolUse/Bash interception for destructive Git commands.                                                                                                                   | Do not duplicate: native host permissions and repository protections remain authoritative; a plugin-wide command guard can block legitimate work or conflict with consumer policy. |
| Claude Code native Hooks   | Event-specific hooks; Stop can block a turn, TaskCompleted can block native task completion, SessionStart runs before the first prompt, and PreToolUse runs before every tool call. | Use only the native Stop event for the one invariant visible in native session state. Do not generalize a specific project gate to all consumers.                                  |

## Stop hook contract

- **Event:** `Stop` only. User interrupts are not intercepted.
- **Invariant:** do not end the current turn while native delegated agent,
  workflow, teammate, cloud-session or MCP work remains active.
  **Excluded:** shell and monitor tasks, because these may intentionally host
  a
  long-running development server or log follower.
  **No state:** the script reads only the current native event payload. No
  files,
  database, network, transcript parser, polling loop or custom task registry.
- **No extra mandatory hook dependency:** `jq` is an optional parser. If
  unavailable, the
  hook exits successfully and the session proceeds. The hook is not a consumer
  dependency or a required toolchain item.
  **Fail-open:** malformed input, missing parser, command error or timeout
  does
  not block the session. The manifest explicitly sets `onFailure: continue`.
- **Bounded:** one-second timeout. `stop_hook_active` prevents a repeated
  self-triggering Stop block; Claude Code also has its native continuation
  cap.
- **No startup path:** no SessionStart or UserPromptSubmit hook exists, so the
  plugin cannot prevent the agent from starting or accepting its first prompt.

## What Hooks do not prove

This hook only prevents stopping while visible delegated work is active. It
does
not prove that a feature is correct, that all tests passed, that a PR is
merged,
or that a release is verified. Those outcomes must be enforced by the
consumer's
native pre-commit/local gates and hosted CI, and verified against the exact
candidate. A universal TaskCompleted test hook was rejected because consumers
have different stacks and acceptance commands; inventing a shared command or
hard-coded product schema would incorrectly constrain consumer architecture.

## Verification

The hook tests cover active delegated work, completed work, excluded
long-lived
shell tasks, malformed input, missing `jq`, `stop_hook_active`, manifest scope,
explicit fail-open behavior and the timeout bound. Any future Hook must add an
explicit invariant, a failure-mode table, exact event/input semantics and
tests
before it is enabled.

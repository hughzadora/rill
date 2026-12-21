#!/usr/bin/env bash

# Fail open when the optional parser is unavailable or the native event payload
# cannot be read. This hook never participates in session startup or tool calls.
command -v jq >/dev/null 2>&1 || exit 0
input=$(cat) || exit 0

# Wait only for active delegated agent/workflow/MCP work. Shell and monitor
# tasks are deliberately excluded because they may be intentionally long-lived
# development servers. stop_hook_active prevents a self-sustaining Stop loop.
if printf '%s\n' "$input" | jq -e '
  .stop_hook_active != true
  and any(.background_tasks[]?;
    (.type == "subagent" or .type == "workflow" or .type == "teammate" or .type == "cloud session" or .type == "MCP task")
    and (.status != "completed" and .status != "failed" and .status != "cancelled" and .status != "stopped")
  )
' >/dev/null 2>&1; then
  jq -cn '{decision:"block",reason:"Native delegated work is still active. Wait for that work to finish and integrate its result before ending this turn."}'
fi

exit 0

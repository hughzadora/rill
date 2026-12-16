---
name: visual-companion
description: >-
  Show and compare visual concepts in a browser reachable from the user's SSH
  or Tailscale client.
---

# Visual Companion

Use this optional tool when a mockup, layout, diagram, or side-by-side visual
comparison is more useful than text. Keep requirements, scope, conceptual
trade-offs, and technical questions in the conversation. Start the LAN-bound
server when seeing a mockup would help; this is routine presentation, not an
Owner decision.
Obtain any material Owner decision through Claude Code's native
`AskUserQuestion` interface: offer 2–4 concrete options, put the recommended
option first and mark it `(Recommended)`, and state the consequences. Browser
clicks are supplementary feedback, never the decision interface. Do not ask for
decisions or feedback through free-form chat. If the native interface is
unavailable, report the blocker and pause only work that depends on the
unresolved decision.

Read [the companion guide](references/guide.md) before starting the server.
Follow its session key, LAN/Tailscale binding, file handling, and shutdown
instructions. The server binds `0.0.0.0` and reports a Tailscale IPv4 when
available; share the complete keyed URL with the intended remote browser. The
guide and scripts are under this skill directory.

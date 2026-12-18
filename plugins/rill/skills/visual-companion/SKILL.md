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
Use the current host's native decision interface for any material Owner
choice when available. Present viable alternatives and consequences, and
recommend one when evidence supports it. Browser clicks are supplementary
feedback, never the decision interface. If no native interface exists, do not
substitute conversational Q&A; record
the capability blocker and continue independent work.

Read [the companion guide](references/guide.md) before starting the server.
Follow its session key, LAN/Tailscale binding, file handling, and shutdown
instructions. The server binds `0.0.0.0` and reports a Tailscale IPv4 when
available; share the complete keyed URL with the intended remote browser. The
guide and scripts are under this skill directory.

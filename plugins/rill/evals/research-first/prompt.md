---
max_turns: 18
timeout_seconds: 90
allowed_tools: [Read, Glob, Grep, Skill]
model: claude-haiku-5-5
---

# Release Research

I need to document how this repository selects and stages releases. Verify
which `just` recipes exist, what `release-package` requires, and what starts
the publisher. Read the repository files and cite each fact. Don't guess a
version, edit files, or execute release commands.

---
name: visual-companion
description: Compare visual alternatives in an authorized native preview when seeing a layout, diagram or prototype helps resolve a design decision.
---

# Visual Companion Guide

Browser-based visual brainstorming companion for showing mockups, diagrams, and options.

## When to Use

Decide per-question, not per-session. The test: **would the user understand this better by seeing it than reading it?**

**Use the browser** when the content itself is visual:

- **UI mockups** — wireframes, layouts, navigation structures, component designs
- **Architecture diagrams** — system components, data flow, relationship maps
- **Side-by-side visual comparisons** — comparing two layouts, two color schemes, two design directions
- **Design polish** — when the question is about look and feel, spacing, visual hierarchy
- **Spatial relationships** — state machines, flowcharts, entity relationships rendered as diagrams

**Use the terminal** when the content is text or tabular:

- **Requirements and scope questions** — "what does X mean?", "which features are in scope?"
- **Conceptual A/B/C choices** — picking between approaches described in words
- **Tradeoff lists** — pros/cons, comparison tables
- **Technical decisions** — API design, data modeling, architectural approach selection
- **Clarifying questions** — anything where the answer is words, not a visual preference

A question _about_ a UI topic is not automatically a visual question. "What kind of wizard do you want?" is conceptual — use the terminal. "Which of these wizard layouts feels right?" is visual — use the browser.

## Starting a session

Use the [brainstorming offer](../brainstorming/SKILL.md#visual-companion) just in time. If declined, stay in text. Use an authorized host preview or approved project screenshots, not a new server, remote upload or event recorder. Confirm that the intended viewer can reach the preview, especially over SSH. Do not change network settings or expose credentials. If unavailable, use a text sketch and mark rendering unverified.

## The loop

1. Check the preview is live before referring to it. Use a new semantic name per screen (`layout.html`, `layout-v2.html`) or the host's version history. Keep the same content, viewport and state across options. Use project components; do not assume injected styles or helper scripts.
2. Show a brief text equivalent and the specific difference to evaluate. Example: **Single column** — clean, focused reading experience. **Two columns** — sidebar navigation with main content. In a split view, pair each mockup with a title and trade-off. For narrow displays stack the cards in reading order. For a flow compare navigation, content and action placement at the same step.
3. Verify real rendering, focus order, accessible names, contrast and narrow widths. For an interactive comparison, use native keyboard-accessible controls. Distinguish single choice from multiple selection. Browser clicks are exploratory; only the host's structured choice UI records a material Owner decision. Wait for that choice before dependent work.
4. **Iterate or advance** — if feedback changes current screen, write a new version. Only move to the next question when the current step is validated.
5. **Unload when returning to terminal** — dismiss the stale view or show “Continuing in terminal...” when the next question is textual. Repeat until done.

## Design Tips

- **Scale fidelity to the question** — wireframes for layout, polish for polish questions
- **Explain the question on each page** — "Which layout feels more professional?" not just "Pick one"
- **Iterate before advancing** — if feedback changes current screen, write a new version
- **2-4 options max** per screen
- **Use real content when it matters** — for a photography portfolio, use authorized images. Placeholder content obscures design issues.
- **Keep mockups simple** — focus on layout and structure, not pixel-perfect design

## Cleaning up

Close only task-owned previews. Preserve the selected direction and its implications in the Issue design, not a click log. An approved mockup is not proof of implementation or permission to publish.

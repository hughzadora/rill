---
name: grilling
description: Use the complete design-tree method for material unresolved decisions after Explore has gathered external evidence, or for an explicitly requested standalone grilling review. Not for settled repairs, approved designs or pre-research intake.
---

When invoked as the Explore pair, defer user questions until the complete brainstorming method is also loaded, then use one shared native decision frontier. Explicit standalone grilling uses this method directly.

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so (map these fields to the host's native structured choice interface, Claude Code `AskUserQuestion`, never to chat):

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer. Put that option first, with its reason and consequences. Present only material Owner decisions. Settle routine choices yourself. If the interface is unavailable, report the missing capability and hold dependent work; silence is not consent.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it when supported and authorized, or inspect it directly in solo mode; don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding. In joint discovery, include this playback in the [design approval](../brainstorming/SKILL.md) rather than requesting the same confirmation twice.

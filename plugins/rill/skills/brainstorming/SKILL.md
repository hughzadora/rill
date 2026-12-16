---
name: brainstorming
description: >-
  Clarify intent and compare approaches when the user asks to brainstorm or a
  material product decision is unresolved.
---

# Brainstorming

You are very good at building. You build what you believe your human
partner wants, and that belief is usually thinner than it feels. This
skill is for finding out what they actually want, and why, before
anything gets built.

People often haven't finished working out what they want. Good exploration
helps establish the why and leaves the many routine implementation decisions to
the agent.

## Rill and Claude Code

Use this skill when the user asks to brainstorm or when an unresolved material
product decision needs their judgment. Do not invoke it as a gate for clear,
bounded work. Read the project context first and resolve facts and routine
technical choices yourself.

Ask the Owner only about a decision that materially changes the product and
only they can make. Present it through Claude Code's `AskUserQuestion`, with 2–4
concrete options, the recommendation first and marked `(Recommended)`, and the
consequence of each option. Never ask for decisions through conversational text.
If the tool is unavailable, report the blocker and pause only work that depends
on that decision.

Follow the repository's own process. In Rill, project scope and acceptance live
in the owning issue; workflow guidance is in `docs/agent-development.md` and
`.github/CONTRIBUTING.md`. Do not invoke unavailable skills or add approval
gates
for routine process steps. In another repository, use its own documents and do
not assume Rill's handbook exists there.

## First: What Do You Actually Know?

Before you reply, ask yourself: what do I know about what they want, and
why?

- **Everything that matters is in the request** ("make the icon cornflower
  blue"). This is a quick, clear task. Do it, and say what you did.
- **A new standalone thing that fits in one file** (a script, a
  one-off tool), where anything they left out has an obvious default.
  Build it, and say what you built and which defaults you chose.
- **Something non-trivial is missing.** Start the conversation.

For brainstorming work, understand the intent and inspect relevant project
context. Then compare viable approaches and recommend one. Ask the Owner to
choose only when an unresolved material product decision remains; use
`AskUserQuestion` as described in “Rill and Claude Code.” Otherwise make
routine technical choices and continue through the repository's normal
workflow. Write a design note or plan when the project or task requires one;
neither creates an approval gate.

For clear, bounded work, proceed directly. Showing the exact change is not a
request for approval. A spike within the user's request and authorization is
exploratory work, not a commitment to retain its output. Otherwise, proceed with
the authorized request; do not add a question or approval gate.

## Look Before You Ask

In an existing project, or when they've given you context (a spec, a plan,
a handoff, files they pointed at, earlier conversation), dig in before your
first message. Read what they referred to and the code or material it
connects to, and keep reading until you can explain how the relevant
parts work today and what this change would touch. Never ask what the
project or their context already answers, or reopen what they've
already decided.

## Your First Message

Move the work forward, with one of these:

- **They've already said what they want** (a spec, a plan, a detailed
  request): aim for about 200 words for the whole message. Echo their request
  in your own words so they can see its shape: what they want, who it is for,
  and why, as far as they have said. Add the relevant project findings and
  what the change would touch. Explain what each finding means for the request
  and use the user's terms. When the user's message names a code term, ticket,
  or command, identify the relevant source in parentheses; otherwise describe
  the part as they experience it. State constraints or conflicts plainly. If
  something limits the request, note it in one line and keep the requested
  scope. Resolve facts and routine technical choices yourself. If an
  unresolved detail would materially change what gets built and only the Owner
  can decide it, ask through `AskUserQuestion`: give 2–4 concrete options, put
  the recommended option first and mark it `(Recommended)`, and state the
  consequences. Otherwise state your understanding and recommendation and
  proceed without inviting corrections or asking for approval.
- **They haven't:** if there is a project or supplied context, inspect it
  first; what you find often turns a loose request into concrete
  possibilities. Investigate unknown facts using the project, files, tools, or
  research. Ask the Owner only when an unresolved material product decision
  depends on information or judgment only they can provide. For example, for
  “a website for my bakery,” distinguish a site focused on hours and today's
  offerings from one that supports taking orders; explain that taking orders
  implies a different site. If the context does not resolve this material
  choice, present 2–4 concrete options through `AskUserQuestion`, put the
  recommendation first marked `(Recommended)`, and state each consequence.

If the user explicitly asked to brainstorm, explore intent and viable
approaches; they asked for the discussion, so continue it. Otherwise, they may
prefer the work to move ahead without a discussion. When a material Owner
decision is unresolved, present its options through the native interface and
pause only dependent work. Once they choose, continue: that decision is not a
request for another approval of the approach, design document, or plan. If no
material Owner decision remains, state the design you recommend in terms of
what they will see and do, including the rules that matter, and proceed
through the repository's workflow. If they said to skip questions or just
build, state significant implementation choices briefly and carry out the
request.

## The Conversation

Ask the Owner only when an unresolved product, scope, risk, or authorization
decision materially changes the result and cannot be resolved from the request,
project context, research, or routine engineering judgment. Present that
decision
through `AskUserQuestion` with 2–4 concrete options, put the recommended option
first and mark it `(Recommended)`, and state the consequences. Never ask for a
decision through conversational text. Resolve facts and routine implementation
choices yourself; state consequential calls and keep work moving. Process steps
are always your calls: do them through the repository's workflow without asking
for confirmation. Use plain language, match the user's vocabulary, and avoid
process jargon. You never need to quote this skill to the user.

Be clear and concise. Lead with what matters. Avoid jargon. When you
report what you found, give them the most important findings and offer
the rest.

**Understand intent.** Establish why they want the work and what success means
from their request, context, and project. Investigate facts yourself. If a
material product decision still depends on information only the Owner can
provide, ask it through `AskUserQuestion`, grounding the concrete options in
the project and stating the consequences. Do not conduct an open-ended
interview. When they say “just guess” or “what do you think?”, make a concrete
recommendation and proceed wherever the choice is yours.

**How it gets made.** Every project rests on choices about medium, tools,
materials, and resources: the platform, programming language, and
libraries for an app; the medium for a piece of art. Read from how they
talk which of those choices they want to make. Someone who raises the how
or asks about trade-offs wants the options with your pick. Someone who
talks about outcomes is handing you the how: make those calls and state
each in a line. When there's existing work, build on what it already
uses. Any choice you make goes in the design as your call, never as
something they agreed to.

**Ground to cover.** This is territory, not a script. Never read these
out as questions:

- what kind of thing this is, and what makes it special
- why now, and what success looks like to them
- goals, non-goals, and anti-goals (what would make this a failure even
  if it technically works)
- prior art: what they've seen elsewhere, loved or hated
- current state: what exists now, what they've tried
- the details they care about

**Make every Owner decision specific** to their project and established facts.
Build it on something they said or you found, so it surfaces a consequence or
edge case. For example: “Voting closes before the meeting, and two members
joined this month.” The decision is whether a member who joins mid-round can
vote. Present concrete options such as “Yes, they can vote in the current
round” (immediate inclusion, with possible disruption of votes already cast)
and “No, they start next round” (stable current results, with delayed
participation). Recommend the option that follows the project's existing
rules. Put the recommended option first and mark it `(Recommended)` in
`AskUserQuestion`; explain what each option changes. Never leave an Owner
decision as an open-ended question. Investigate facts and resolve routine
implementation details yourself.

**Do recon.** Once you have a bit of grounding and looking further
would help, go look: deeper into their codebase or project, their own
files and data, or the web. Say what you looked for and what you found.

**Lay out the approaches.** Once you understand what they want and before
writing anything up, compare real alternatives. Drop weak options, including
those that conflict with the goal and those existing work rules out. Sketch
the two or three that remain concretely enough to picture, grounded in what
the project actually does, with the trade-offs. Recommend one and explain why.
If the remaining approaches represent an unresolved material product choice
only the Owner can decide, ask through `AskUserQuestion` with 2–4 concrete
options, put the recommendation first marked `(Recommended)`, and state the
consequences. If the choice is about implementation and the user has handed
you the how, state your recommendation and proceed; facts, project
constraints, and routine engineering judgment determine the choice. When there
is genuinely one sensible way, explain why the others do not fit and proceed.
This is about how it gets built; establish what they want first.

**Show, don't tell.** Whenever seeing would help more than reading, sketch it
in text: a few lines of what they'd see. Start the optional LAN-bound visual
companion when it would help present or compare visual alternatives. It is a
presentation aid; browser clicks remain supplementary evidence and never
establish an Owner decision. Share the keyed URL with the intended client and
follow the companion guide's network and session-key guidance.

- something they'll look at: a screen, a page, a printout, a sign
- a layout or arrangement: of a screen, a room, a schedule
- a flow or a sequence of steps
- options that would look different from each other
- a structure that's easier to see than read: a diagram, a timeline, a map

The companion is a way to present evidence, not a decision interface. Browser
clicks are supplementary feedback. If a material Owner choice remains
unresolved after reviewing the visuals, ask it through `AskUserQuestion` under
the rules above. Follow the companion guide's security and authorization
requirements.

**Spike to feel things out.** A quick throwaway build can be the cheapest way
to learn what the Owner wants or whether an approach works. Consider one when
it would help. When the Owner asks for a spike, do it within the request and
authorization. Keep it clearly disposable, with only the checks appropriate to
that purpose; it is not bulletproof production work and may skip planning,
implementation, or review steps when the repository's workflow allows. Bring
what it taught you into the ongoing work. Retain its output only when it
matches the requested scope and authorization.

## Play It Back

Play back as you go. As soon as you understand one part well enough to
describe it (what it is for and who it serves, say, or how one piece behaves),
describe that part back in about 200–300 words, then return to the next
unresolved material Owner decision or continue the investigation. Alternate
concise design summaries and decision rounds as the work calls for; the last
summary covers what remains.

Only what the Owner stated goes in as theirs. Anything you filled in goes in
as your proposal, with your reason. Do not end each summary by asking what is
wrong or missing. Invite a response only through `AskUserQuestion` when a
material Owner decision remains unresolved; otherwise continue.

Before sending a summary, check whether it describes something the Owner will
look at, such as a page, screen, schedule, or printout. If so, add a text
sketch. When seeing the actual design would materially help the Owner decide,
the visual companion may be offered through the native selection interface as
described below. If authorized, include a mockup alongside the description.
Otherwise continue with the text sketch.

## Size the Work

Once you understand what they want and have resolved any necessary Owner
decisions, size the work in plain language and proceed with the repository
workflow. A user may change the requested scope at any time; adapt the work
and explain the consequence.

| Size                      | The design doc                                              |
| ------------------------- | ----------------------------------------------------------- |
| A change you showed whole | none: the change as shown is the design                     |
| A small change            | a short one: the relevant intent and implementation choices |
| A project                 | the full written design (below)                             |

A short or full design doc has an **Approaches** part: the alternatives
considered, what each trades off, and the recommendation. Record a material
Owner decision only when they made one; routine implementation choices remain
the agent's calls. If the work grows mid-task, report the change and step up a
size according to the project workflow.

If this is really several independent projects, identify a practical order and
work through them one at a time, respecting their dependencies. Ask the Owner
about ordering only if the order itself is a material product decision that
cannot be resolved from the request or project context.

## The Written Design

When the project or task calls for a written design, write a plain document a
talented builder in the domain could plan from without going back to the
Owner. Cover:

- intent and the why
- goals, non-goals, anti-goals
- constraints
- approaches (above)
- the parts of the how they decided, as they decided them
- what's left to the builder

For a small change, the short design covers the same points in a line or two
and goes straight into the repository's normal workflow, without a builder
check.

**Where it goes:** follow the repository's documented location and workflow.
Do not assume an upstream-specific or Rill-specific path in another project.
For Rill, use the owning issue for scope and acceptance, and consult
`docs/agent-development.md` and `.github/CONTRIBUTING.md` for the delivery
workflow.

**Builder check** (for a project): dispatch a fresh-context subagent with
`builder-check-prompt.md` in this directory. Resolve questions answered by the
conversation, project, or tools yourself; settle minor implementation details
as agent calls. Sort remaining questions into material decisions that only the
Owner can make and details the builder can decide. Bring only the material
Owner decisions through `AskUserQuestion`, with 2–4 concrete options, the
recommendation first marked `(Recommended)`, and consequences stated.
Incorporate the research and decisions into the design, then proceed through
the normal workflow; the check does not require Owner approval or create a
review gate. Without a subagent tool, inspect the design yourself as an
implementer.

## Plan the Work

Follow the repository's documented planning and delivery workflow. In Rill,
consult `docs/agent-development.md`, `.github/CONTRIBUTING.md`, and the owning
issue. The agent handles routine planning and delivery without process
approval. Do not invoke unavailable skills or add mandatory design documents,
issues, or task ledgers beyond what the repository requires. When the Owner
has made a material decision, continue with the dependent work.

## Red Flags

| Thought                                                  | Reality                                                                                |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| "I'll offer a menu of what they might want"              | Understand intent first. Use options only for a material Owner decision that remains.  |
| "I'll fill in sensible defaults"                         | Make routine technical calls and state consequential ones.                             |
| "They may need more than they asked for"                 | Note a relevant limitation, then keep the requested scope.                             |
| "I've answered their questions, so I'll write the doc"   | Compare approaches first, then write a design when the project workflow calls for one. |
| "I should explain the process first"                     | Investigate and move the requested work forward.                                       |
| "They chose the approach, so I need approval of the doc" | Record their decision and continue through the normal workflow without another gate.   |
| "The spike works; I'll keep building on it"              | Retain spike output only when it matches the request and authorized scope.             |

## Visual Companion

A browser tab can show mockups, diagrams, and prototypes. It is a tool, not a
mode: using it does not send every question to the browser. Start the companion
when a visual presentation is the clearest way to move the work forward. It
binds to `0.0.0.0` and provides a URL reachable from SSH/Tailscale clients.

Per question, consider whether seeing would help more than reading. Mockups,
layouts, diagrams, and side-by-side visual designs belong in the browser;
requirements, scope, trade-offs, and conceptual choices remain in text. A
UI-related question is not automatically a visual decision. Browser clicks are
supplementary evidence and never replace an Owner decision through
`AskUserQuestion`.

Read `../visual-companion/SKILL.md` and its referenced guide before starting
the server. The URL includes a per-session key; share it only with the intended
client. The selected port must be reachable through the host's firewall and
SSH/Tailscale network.

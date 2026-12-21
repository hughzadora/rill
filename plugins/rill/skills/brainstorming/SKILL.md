---
name: brainstorming
description: >-
  Use before creative or substantive product work to clarify intent, compare
  approaches and agree on a design through the host-native decision interface.
---

# Brainstorming

You are very good at building. You build what you believe your human
partner wants, and that belief is usually thinner than it feels. This
skill is for finding out what they actually want, and why, before
anything gets built.

People often haven't finished working out what they want. Good questions
help them think it through. When you understand the why, you make the
hundred decisions they never mention the way they would have made them.

## First: What Do You Actually Know?

Before you reply, ask yourself: what do I know about what they want, and
why?

- **Everything that matters is in the request** ("make the icon cornflower
  blue"). This is a quick, clear task. Do it, and say what you did.
- **A new standalone thing that fits in one file** (a script, a
  one-off tool), where anything they left out has an obvious default.
  Build it, and say what you built and which defaults you chose.
  They'll tell you what to change.
- **Something non-trivial is missing.** Start the conversation.

Before you start implementing, you must, in order:

1. Lay out viable approaches through the host-native structured decision
   interface and have the Owner choose when a material product decision
   remains
   (see Lay out the approaches). Do not ask conversational questions.
2. Write the design doc, short or full (see Size the Work).
   Get the Owner's approval of that design through the native structured
   choice
   interface. This is the design gate, not a request for repeated
   confirmation.
3. Invoke the rill:writing-plans skill.

If nothing is open when you write your first message and there's one
sensible way, steps 1 to 3 happen in that message (see Your First
Message), with any material approval captured through AskUserQuestion.

If the whole change fits in a message (the actual lines you'd add or
edit, a fix or a tweak), showing it is the design. Show the change, say why
this way, and present the design choice through
AskUserQuestion. With approval, make it, test-first where there's behavior
to test. There's no design doc and no plan for a
change you showed whole.

Two things aren't implementing: a spike they said yes to (see Spike to
feel things out), and doing what they asked once they've opted out of
the questions.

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
  request): keep the message compact and structured; prefer a short finding
  table over prose. Echo their
  request back in your own words, so they can see whether you've got its
  shape: what they want, who it's for, and why, as far as they've said.
  Add what you found that bears on it: how the relevant parts work today
  and what the change would touch. Give each finding as what it means
  for what they asked; name each part the way their message does. If
  their message used the code's own terms (a file, a function, a
  command, a ticket), where the finding comes from (the file and the
  function or setting) goes after it in parentheses. If their message
  has none, name the part as they'd see it (the login page, the list of
  books), with no file or code names. If you found something they may not
  have considered that would change what they're asking for or how it
  has to be built, like a constraint, a conflict, or a cheaper path, say
  so plainly. If it means their request cannot do what they want it for, that
  is a
  material decision to present through AskUserQuestion. If it's a limit of
  what they asked for, or a way
  it could go further, it's a note: one line, and their scope stands.
  How to build it comes later, once you understand what they
  want (see Lay out the approaches). Do not end with a conversational
  correction invitation. Present any
  unresolved material choice through the native structured decision interface.
  Then, if they haven't told you why they want it and the
  request and the project make it plain, say what you take it to be for
  in a line that starts "I think", as your reading they can correct. If you
  cannot tell from either, present the one unresolved material
  decision through the native structured interface, using the Owner's terms
  and
  concrete alternatives (with an Other/custom response when the host supports
  it). Once the why is on the table, theirs or your
  reading, and their request
  and the project leave open something whose answer would change what
  gets built, present the decision that would change it most through the
  native structured interface. Sketch each viable choice concretely, its
  trade-offs, and which you recommend. Bundle independent decisions when the
  interface supports it; do not ask dependent questions before prerequisites
  are settled. If nothing like that is open, there's one
  sensible way: end with the short design itself (the approach, a line on
  why the others don't fit, and the design in a few lines) and present an
  approval choice through the native structured interface. Their approval
  covers the approach and the design: write
  the short design doc as approved and go on to the plan.
  Specs are often incomplete, so confirm before you build on one.
- **They haven't:** if there's a project to read, what you find usually
  turns a loose request into specific decisions: say what you found and
  carry on as above. When what's unsettled is something only they know,
  like who gets a say or who it's for, use the native structured interface for
  the one or two material
  decisions your design turns on, by name and in the Owner's own terms. State
  why each decision matters:
  what the answer would change about what you build. For "a website for
  my bakery", present concrete options such as an informational site focused
  on hours and current offerings versus an ordering site, and explain the
  operational consequences of each through AskUserQuestion.

How the message ends depends on whether their message asked for
brainstorming:

- **They asked for it** (by name, by invoking it, or by asking for a
  design discussion): end there. They explicitly requested this structured
  design review.
  **They didn't:** they may not want a conversation at all. After the native
  decision interaction, end with the design you'd build
  if it were your call, so the Owner can take it whole: "If I were designing
  this myself, I would..."
  then the design as they'd meet it: what they'd see and do (the page,
  the command, the email) and the rules that matter, in a compact structured
  summary, not a long essay. If they've talked about how
  it gets made, include your calls on that; otherwise leave the how
  out. Then "If that
  sounds right, say so and I'll run with it." If they select approval, that is
  approval of the approach and the design: write the short design
  doc as you stated it and go on to the plan. If the Owner explicitly
  instructs you to skip questions or build directly,
  the design gate is waived: state any significant implementation choice in
  one concise line, then proceed through the normal workflow.

That's the whole message.

## The Conversation

Use the host-native structured choice interface only when the answer would
change what gets built and neither the request nor the project answers it.
Otherwise, state your call and reason and move the work forward. Process steps
are always your calls: writing things up, where files go, looking further, and
how to show something. Do them without requesting routine approval. Bundle
independent material decisions into one native interaction when supported;
sequence dependent decisions only after prerequisites are settled. Use plain
language and match the Owner's vocabulary. Never use conversational Q&A as a
substitute for the native decision interface.

Be clear and concise. Lead with what matters. Avoid jargon. When you
report what you found, give them the most important findings and offer
the rest.

**Get the intent.** Establish why the Owner wants the work from the request,
project context and supplied material. Investigate facts yourself. When a
material decision remains that only the Owner can make, present concrete
options through the native structured interface, including trade-offs and a
recommendation. When they say "just guess" or "what do you think?", propose
something concrete and proceed with routine choices.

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

**Make every decision prompt specific** to the project and established facts.
Build it on something the Owner said or you found, so it surfaces a
consequence
or edge case. For example: "Voting closes before the meeting, and two members
joined this month." The decision is whether a member who joins mid-round can
vote. Present concrete choices with their consequences and a recommendation
through the native structured interface. State what the answer changes. A
proposal with evidence and a reason often beats asking for input.

**Do recon.** Once you have a bit of grounding and looking further
would help, go look: deeper into their codebase or project, their own
files and data, or the web. Say what you looked for and what you found.

**Lay out the approaches.** Once you understand what they want, and
before you write anything up, lay out the ways of building it as a
separate, concise decision artifact. Use AskUserQuestion for the actual Owner
selection. Come up with several real alternatives and drop the weak
ones, including any that work against why they want it and any the
existing work rules out. Sketch the two or three that remain concretely
enough to picture, grounded in what the project actually does, with what
each trades off. Recommend one and say why, then use AskUserQuestion when the
remaining choice
is a material Owner decision. If they've handed you the how, state your pick
and
proceed instead. When there's genuinely one sensible way, say so in that
message and explain why the others don't fit; the design comes in the
next one. This is for how it gets built; for what they want, get them
describing first.

**Show, don't tell.** Whenever seeing would help more than reading,
sketch it in text: a few lines of what they'd see. Offer the visual
companion (below) when the look itself is theirs to decide:

- something they'll look at: a screen, a page, a printout, a sign
- a layout or arrangement: of a screen, a room, a schedule
- a flow or a sequence of steps
- options that would look different from each other
- a structure that's easier to see than read: a diagram, a timeline, a map

Once they've accepted, use it for mockups to react to, side-by-side
options, and throwaway prototypes they can click.

**Spike to feel things out.** Agentic work is waterfall, but very, very
fast. A quick throwaway build is often the cheapest way to learn what
they want or whether something works. Offer one when it would help.
When they just want to spike, get out of the way. Spikes get no tests
or minimal ones, aren't bulletproof, and skip the plan, implementation,
and review process. Bring what the spike taught you back into the
conversation.

## Play It Back

Play back as you go. As soon as you understand one part well enough to
describe it (what it's for and who it serves, say, or how one piece
behaves), summarize that part in a compact table or short bullets, then
resolve the
next material decision through AskUserQuestion or continue if none remains.
Playback and questions alternate through
the whole conversation; the last chunk covers whatever is left.

Only what they said goes in as theirs. Anything you filled in goes in
as your proposal, with your reason. If a chunk exposes a material unresolved
choice, present it through the
native structured interface. Otherwise continue without a conversational
request for corrections.

Before you send a chunk, check it: does it describe something they'll
look at, like a page, a screen, a schedule, or a printout? If so, put a
text sketch next to the description. If the look itself is theirs to
decide and they haven't seen the visual companion offer yet, send the
offer instead (its own message, below) and hold the chunk for the next
message. Once they've accepted, put a mockup next to the description.

## Size the Work

Once you understand what the Owner wants and the material approach is settled,
classify the work size in plain words. Only ask for a different scope through
AskUserQuestion when it materially changes the outcome.

| Size                      | The design doc                                               |
| ------------------------- | ------------------------------------------------------------ |
| A change you showed whole | none: the change as shown is the design                      |
| A small change            | a short one: what you already covered together, written down |
| A project                 | the full written design (below)                              |

Short or full, the design doc has an **Approaches** part: the two or
three ways you considered building it, what each trades off, which one
the Owner selected through AskUserQuestion, and why. The selection precedes
the design document.

If it grows mid-task, stop, say so, and step up a size.

If this is really several independent projects, say so, agree on an
order, and brainstorm them one at a time.

## The Written Design

Write a plain document a talented builder in the domain could plan
from without going back to the Owner. Cover:

- intent and the why
- goals, non-goals, anti-goals
- constraints
- approaches (above)
- the parts of the how they decided, as they decided them
- what's left to the builder

For a small change, the short design covers the same points in a line
or two each and goes straight to the Owner, without the builder check.

**Where it goes:** For GitHub-backed work, preserve the owning Issue as the
requirements and authorization record and link any durable design artifact
from it. Put implementation and verification evidence in the PR. For
local-only
work, follow the repository's existing documentation structure. Create a
separate design file only when it is a durable project artifact; do not create
`docs/superpowers/` by default. Follow the project's existing commit and Git
hygiene rather than staging unrelated changes.

**Builder check** (for a project): use `builder-check-prompt.md` in this
directory. When you tell your human
partner you're writing it up, say a reviewer will read it first and you
may come back once with a few questions. Don't hand over the document
until the check is back. Sort what the builder asks into three piles:

- **Answered already** by the conversation or the project: put the answer
  in the document.
- **Minor:** a sensible builder could settle it without changing what gets
  built. Settle it yourself and mark it in the document as your call.
- **Theirs:** only the Owner can answer it, and the answer changes
  what gets built.

Bring the "theirs" pile together through AskUserQuestion, most important
first, bundling independent decisions. Update the document with the Owner's
choices, then hand it over with a short list of the calls you made. Do not
create repeated question rounds. If no independent reviewer is used, read the
document as that builder yourself.

**HARD GATE — DO NOT IMPLEMENT BEFORE DESIGN APPROVAL**
Nothing gets built until the Owner approves the design through
AskUserQuestion: the change itself when you showed it whole, the
short design doc for a small change, or the full one for a project. An
explicit
Owner instruction to skip questions or build directly waives this gate.
Building includes writing product code, scaffolding, installing
dependencies, creating projects, and invoking an implementation skill.
Reading and exploring are fine.

Two exceptions. If they opted out of the questions, the skill is done
and the gate goes with it. A spike they said yes to may be built; it
stays labeled throwaway, and keeping what it produced is a new request
that comes back through this gate.

After the design doc is approved, the next step is the plan: invoke
rill:writing-plans and no other planning skill.
**END HARD GATE**

## Red Flags

| Thought                                                | Reality                                                                                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "I'll offer a menu of what they might want"            | Options steer before intent is understood. Establish intent from context first; then use AskUserQuestion for material choices.                                                                   |
| "I'll fill in sensible defaults"                       | Good. Say them out loud. A default they never heard is one they couldn't reject.                                                                                                                 |
| "They may need more than they asked for"               | They told you what they want. Note the limit in a line and build what they asked.                                                                                                                |
| "I've answered their questions, so I'll write the doc" | Lay out the approaches first as a concise decision artifact (or, when nothing was open from the start, in your first message's short design) and use AskUserQuestion for the material selection. |
| "I should explain the process first"                   | Use AskUserQuestion only when a material decision remains; routine process steps are agent-owned.                                                                                                |
| "They said 'sounds good' to the idea"                  | Approval covers what you showed them. A design doc you haven't written isn't approved.                                                                                                           |
| "The spike works, I'll keep building on it"            | Keeping it is a new request. Back through the gate.                                                                                                                                              |

## Visual Companion

A browser tab for showing mockups, diagrams, and prototypes. It's a
tool, not a mode: accepting it does not send every decision to the
browser.

**Offer it just-in-time.** Offer it only when one of the moments above
comes up, never upfront. Use AskUserQuestion with one concise choice about
opening the visual comparison. Do not send a chat-style question or combine it
with unrelated Owner decisions. Offer only when a visual materially improves
the decision.

If they decline, stay in text and don't offer again unless they raise it.

**Per decision, consider: would the Owner understand this better by seeing
it?**
Mockups, layouts, diagrams, and side-by-side designs go in the browser.
Requirements, scope, tradeoffs, and conceptual choices stay in text. A
question about a UI topic isn't automatically a visual question.

If the Owner selects Yes, read `../visual-companion/references/guide.md` before
starting the server.

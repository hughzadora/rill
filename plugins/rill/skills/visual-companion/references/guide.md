# Visual Companion Guide

Browser-based visual brainstorming companion for showing mockups,
diagrams, and options.

## When to Use

Decide per-question, not per-session. The test: **would the user
understand this better by seeing it than reading it?**

**Use the browser** when the content itself is visual:

- **UI mockups** — wireframes, layouts, navigation structures, component designs
- **Architecture diagrams** — system components, data flow, relationship maps
- **Side-by-side visual comparisons** — comparing two layouts, two color
  schemes, two design directions
- **Design polish** — when the question is about look and feel, spacing,
  visual hierarchy
- **Spatial relationships** — state machines, flowcharts, entity
  relationships rendered as diagrams

**Use the terminal** when the content is text or tabular:

- **Requirements and scope questions** — "what does X mean?", "which
  features are in scope?"
- **Conceptual A/B/C choices** — picking between approaches described in words
- **Tradeoff lists** — pros/cons, comparison tables
- **Technical decisions** — API design, data modeling, architectural approach
  selection
- **Fact finding** — anything whose answer is words, not a visual preference;
  investigate it in project context or research before involving the Owner

A question _about_ a UI topic is not automatically a visual question.
A fact needed to build a wizard should be researched or read from the project.
A material choice between wizard layouts should use `AskUserQuestion`; browser
mockups can provide supplementary evidence, but clicks do not record the
decision.

## How It Works

The server watches a directory for HTML files and serves the newest one to
the browser. You write HTML content to `screen_dir`, the user sees it in
their browser and can click to select options. Selections are recorded to
`state_dir/events` that you read on your next turn.

**Content fragments vs full documents:** If your HTML file starts with
`<!DOCTYPE` or `<html`, the server serves it as-is (just injects the helper
script). Otherwise, the server automatically wraps your content in the
frame template — adding the header, CSS theme, connection status, and all
interactive infrastructure. **Write content fragments by default.** Only
write full documents when you need complete control over the page.

## Starting a Session

```bash
# Start the LAN-accessible companion. It binds 0.0.0.0 and reports a Tailscale
# IPv4 when available, otherwise a private LAN IPv4. --open opens the local
# browser; share the complete keyed URL with the remote browser.
bash "${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/start-server.sh" \
  --project-dir /path/to/project --open

# Returns: {"type":"server-started","port":52341,
#           "url":"http://100.64.0.2:52341/?key=ab12…",
#           "screen_dir":"/path/to/project/.rill/brainstorm/12345/content",
#           "state_dir":"/path/to/project/.rill/brainstorm/12345/state"}
```

Save `screen_dir` and `state_dir` from the response. With `--open`, the
browser opens itself when you push the first screen — you don't need to ask
the user to open it, but still share the URL as a fallback (headless/remote
setups won't auto-open).

**The URL contains a session key (`?key=…`).** The server rejects any request
without it, so always give the user the **complete** URL from the `url` field —
never strip the query string, and never hand out a bare `http://host:port`. The
key gates HTTP and WebSocket access so a stray browser tab or another machine on
the network can't read the screens or inject events. After the first load the
browser remembers the key via a cookie, so reloads and `/files/*` assets work
without repeating it.

**Finding connection info:** The server writes its startup JSON to
`$STATE_DIR/server-info`. If you launched the server in the background and
didn't capture stdout, read that file to get the URL and port. When using
`--project-dir`, check `<project>/.rill/brainstorm/` for the session
directory.

**Note:** Pass the project root as `--project-dir` so mockups persist in
`.rill/brainstorm/` and survive server restarts. Without it, files go to
`/tmp` and get cleaned up. Remind the user to add `.rill/` to `.gitignore`
if it's not already there.

The listener always binds `0.0.0.0`, including when a caller passes an older
loopback `--host` value. The URL uses a Tailscale IPv4 address when available,
otherwise a private LAN IPv4. Share the complete URL including `?key=…` with the
browser on the SSH client or another authorized network device. Network and
host firewall rules still need to allow the selected port between those devices.

**Launching the server (Claude Code only):**

The visual companion is supported on Claude Code. Other hosts are not
advertised: their shell environments reap detached processes in ways this
plugin does not test or document.

```bash
# Default mode works — the script backgrounds the server itself.
bash "${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/start-server.sh" \
  --project-dir /path/to/project --open
```

If the tool call must not block, use `run_in_background: true` so the server
survives across conversation turns, then read `$STATE_DIR/server-info` on
the next turn to get the URL and port.

The server binds `0.0.0.0` so browsers on the SSH client, Tailscale network,
or reachable LAN can connect. The keyed URL is a bearer credential: share it
only with the intended client, and stop the server when the session ends. The
listener does not configure firewall rules or expose the port through a router
or tunnel; the host network must already permit that route.

```bash
bash "${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/start-server.sh" \
  --project-dir /path/to/project \
  --url-host 100.64.0.2
```

Use `--url-host` to select a different private, routable IPv4 address for the
returned URL. The server rejects public, localhost, loopback, wildcard,
multicast, and non-IPv4 overrides so the URL remains on a private network.

## The Loop

1. **Check server is alive**, then **write HTML** to a new file in `screen_dir`:
   - **Required: confirm the server is alive before referring to the URL or
     pushing a screen.** Check that `$STATE_DIR/server-info` exists and
     `$STATE_DIR/server-stopped` does not. If it has shut down, restart it
     with `start-server.sh` using the **same `--project-dir`** — it reuses
     the same port, so the user's open tab reconnects on its own (it shows a
     "paused" overlay while the server is down) and you don't need to send a
     new URL. The server auto-exits after 4 hours idle (configurable with
     `--idle-timeout-minutes`).
   - Use semantic filenames: `platform.html`, `visual-style.html`, `layout.html`
   - **Never reuse filenames** — each screen gets a fresh file
   - Use your file-creation tool — **never use cat/heredoc** (dumps noise
     into terminal)
   - Server automatically serves the newest file

2. **Present the screen:**
   - Remind the user of the URL and briefly describe what's on screen (e.g.,
     "Showing 3 layout options for the homepage").
   - Use browser clicks only as supplementary visual feedback. They do not
     establish or replace an Owner decision.

3. **After visual feedback:**
   - Read `$STATE_DIR/events` if it exists — this contains browser interactions
     (clicks, selections) as JSON lines.
   - If the user's material product choice is still unresolved after reviewing
     the visual evidence, ask only that choice through Claude Code's
     `AskUserQuestion`, with viable alternatives, a recommendation when supported,
     and consequences stated. Do not force a fixed option count. If the native
     interface is unavailable, pause only dependent work and report the blocker.

4. **Iterate or advance** — if the visual evidence supports refining the screen,
   write a new file (e.g., `layout-v2.html`). Advance when no material Owner
   decision remains unresolved; otherwise use the native selection interface.

5. **Unload when returning to terminal** — when the next step doesn't need
   the browser (e.g., fact finding, a tradeoff discussion), push a
   waiting screen to clear the stale content:

   ```html
   <!-- filename: waiting.html (or waiting-2.html, etc.) -->
   <div style="display:flex;align-items:center;justify-content:center;min-height:60vh">
     <p class="subtitle">Continuing in terminal...</p>
   </div>
   ```

   This prevents the user from staring at a resolved choice while the
   conversation has moved on. When the next visual question comes up, push
   a new content file as usual.

6. Repeat until done.

## Writing Content Fragments

Write just the content that goes inside the page. The server wraps it in
the frame template automatically (header, theme CSS, connection status, and
all interactive infrastructure).

**Minimal example:**

```html
<h2>Which layout works better?</h2>
<p class="subtitle">Consider readability and visual hierarchy</p>

<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>Single Column</h3>
      <p>Clean, focused reading experience</p>
    </div>
  </div>
  <div class="option" data-choice="b" onclick="toggleSelect(this)">
    <div class="letter">B</div>
    <div class="content">
      <h3>Two Column</h3>
      <p>Sidebar navigation with main content</p>
    </div>
  </div>
</div>
```

That's it. No `<html>`, no CSS, no `<script>` tags needed. The server
provides all of that.

## CSS Classes Available

The frame template provides these CSS classes for your content:

### Options (A/B/C choices)

```html
<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>Title</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

**Multi-select:** Add `data-multiselect` to the container to let users
select multiple options. Each click toggles the item's selected styling.

```html
<div class="options" data-multiselect>
  <!-- same option markup — users can select/deselect multiple -->
</div>
```

### Cards (visual designs)

```html
<div class="cards">
  <div class="card" data-choice="design1" onclick="toggleSelect(this)">
    <div class="card-image"><!-- mockup content --></div>
    <div class="card-body">
      <h3>Name</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

`.card-image` stacks children vertically (`min-height: 140px`) so
multi-part mockups (e.g. `.mock-nav` + `.mock-content`) don't clip
horizontally, while direct `img` and `svg` children stay centered.

### Mockup container

```html
<div class="mockup">
  <div class="mockup-header">Preview: Dashboard Layout</div>
  <div class="mockup-body"><!-- your mockup HTML --></div>
</div>
```

### Split view (side-by-side)

```html
<div class="split">
  <div class="mockup"><!-- left --></div>
  <div class="mockup"><!-- right --></div>
</div>
```

### Pros/Cons

```html
<div class="pros-cons">
  <div class="pros">
    <h4>Pros</h4>
    <ul>
      <li>Benefit</li>
    </ul>
  </div>
  <div class="cons">
    <h4>Cons</h4>
    <ul>
      <li>Drawback</li>
    </ul>
  </div>
</div>
```

### Mock elements (wireframe building blocks)

```html
<div class="mock-nav">Logo | Home | About | Contact</div>
<div style="display: flex;">
  <div class="mock-sidebar">Navigation</div>
  <div class="mock-content">Main content area</div>
</div>
<button class="mock-button">Action Button</button>
<input class="mock-input" placeholder="Input field" />
<div class="placeholder">Placeholder area</div>
```

### Typography and sections

- `h2` — page title
- `h3` — section heading
- `.subtitle` — secondary text below title
- `.section` — content block with bottom margin
- `.label` — small uppercase label text

## Browser Events Format

When the user clicks options in the browser, their interactions are
recorded to `$STATE_DIR/events` (one JSON object per line). The file is
cleared automatically when you push a new screen.

```jsonl
{"type":"click","choice":"a","text":"Option A - Simple
Layout","timestamp":1706000101}
{"type":"click","choice":"c","text":"Option C - Complex
Grid","timestamp":1706000108}
{"type":"click","choice":"b","text":"Option B - Hybrid","timestamp":1706000115}
```

The full event stream shows the user's exploration path — they may click
multiple options while comparing them. Browser clicks never establish the
Owner's decision, including the last click. Treat all events as supplementary
context and obtain any material Owner decision through `AskUserQuestion`.

If `$STATE_DIR/events` doesn't exist, no browser interaction was recorded. Use
the selected native option; do not ask for a free-form response.

## Design Tips

- **Scale fidelity to the question** — wireframes for layout, polish for
  polish questions
- **Explain the question on each page** — "Which layout feels more
  professional?" not just "Pick one"
- **Iterate before advancing** — if feedback changes current screen,
  write a new version
- Show only the alternatives needed for a clear decision. Avoid overwhelming
  the screen.
- **Use real content when it matters** — realistic sample text and locally
  generated placeholder graphics beat lorem ipsum. Placeholder content
  obscures design issues. Do not load images from external services.
- **Keep mockups simple** — focus on layout and structure, not pixel-perfect
  design

## File Naming

- Use semantic names: `platform.html`, `visual-style.html`, `layout.html`
- Never reuse filenames — each screen must be a new file
- For iterations: append version suffix like `layout-v2.html`, `layout-v3.html`
- Server serves newest file by modification time

## Cleaning Up

```bash
# Pass the session directory (the parent of state_dir from server-info):
bash "${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/stop-server.sh" \
  /path/to/project/.rill/brainstorm/12345-1706000000
```

If the session used `--project-dir`, mockup files persist in
`.rill/brainstorm/` for later reference. Only `/tmp` sessions get deleted
on stop.

## Reference

- Frame template (CSS reference):
  `${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/frame-template.html`
- Helper script (client-side):
  `${CLAUDE_PLUGIN_ROOT}/skills/visual-companion/scripts/helper.js`

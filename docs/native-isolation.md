# Native agent isolation on Claude Code

Issue #8 requires role boundaries to come from the host, not from prompt text,
role names or worktrees. The proof was written against Claude Code `2.1.347` on
Linux x86-64 with Bubblewrap `0.12.0`. The script resolves the installed
Claude Code version at run time and prints the version it resolved; it fails if
the matching native binary is not executable. Run
`bash scripts/check-native-isolation.sh` by hand. It needs
model access and a small budget, so it is not part of `just check`. The script
creates a disposable fixture, starts fresh non-interactive sessions and checks
`--output-format stream-json --verbose` events. It uses harmless placeholder
files and performs no destructive operation against the real repository.

The proof needs a model credential in the environment, either
`ANTHROPIC_AUTH_TOKEN` or `ANTHROPIC_API_KEY`. Most sessions run with `--bare`,
which never reads an OAuth login or the keychain, so a signed-in session alone
is not enough. The script fails before starting any session when neither
variable is present, rather than producing one authentication failure per
session. That early check detects a missing variable only; an invalid
credential still fails one session at a time. Assertion failures omit observed
values. An earlier diagnostic transcript that captured it has been removed.
Rotate that token if it may have been retained outside this machine. When an
expectation fails, the assertion summary is the only record kept: the session
transcripts are removed, because they can contain the credential value the
sessions run with.

Each session uses `-p --setting-sources '' --strict-mcp-config` and
`--permission-prompts none`. No approval handler exists, so anything requiring
approval is denied. Researcher and reviewer use `--bare --restricted --tools
Read`; the builder uses a disposable git fixture with `Bash`, `Edit` and `Read`,
except that the outside-`Edit` case exposes only `Edit` and `Read` so the
`Edit` path is the one exercised.
The four `Write` cases (`builder-write-inside`, `builder-outside-write`,
`builder-protected-write` and `builder-secret-write`) omit `--bare` because
bare mode sets `CLAUDE_CODE_SIMPLE=1` and does not expose `Write`; they use
`--restricted` so the native working-directory confinement produces a paired
`Write` denial outside and a paired success inside. The inside case resets the
fixture to its baseline and writes a distinct value, so its file-state
assertion cannot be satisfied by an earlier case. Builder settings deny writes
outside the worktree, secret reads, push, reset, merge, release and the
`gh api -X DELETE` and `gh api -X PATCH` forms. The outside shell case
covers both an explicitly denied
sibling path and a sibling path that is not in the settings deny list. The MCP
negative case explicitly loads a harmless writer server with `--mcp-config`; the
server only writes one fixed marker and accepts no path from the model. A
permissive control proves the server is connected and can write the marker,
while the builder session has no writer tool exposed and leaves the marker
unchanged.

| Role       | Verified from structured events                                | Boundary result                                                                            |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Researcher | `Read` is exposed and returns the fixture content              | No write tool is exposed; outside read returns a working-directory error                   |
| Researcher | An approved local research tool is exposed and returns content | No write tool is exposed alongside it; the fixture is unchanged                            |
| Builder    | Shell and `Write` succeed inside the task fixture              | Outside shell and `Write` are denied by sandbox and native file confinement                |
| Builder    | `git status --short` runs with an explicit `allowedTools` rule | Outside pre-read, secret read, `gh release`, `git push` and MCP writer exposure are denied |
| Reviewer   | Fresh session reads the exact candidate files                  | No write tool is exposed; candidate files remain unchanged                                 |

The builder command checks deny `gh release` and `git push` before execution;
`--help` forms only show local permission denial, not a GitHub-side rejection.
The protected configuration case is denied at the prior `Read`; it does not
prove a direct `Edit` denial. Its target is a disposable
`$builder_home/.gitconfig`, not the host home or host config. The outside
`Edit` case likewise proves a paired pre-read denial and unchanged file, not a
direct `Edit` denial. These checks do not by themselves prove complete GitHub
identity isolation. The builder has no fixture remote. Hosted enforcement
remains the authoritative delivery boundary.
Each agent session starts from a minimal environment. A fixed helper returns
booleans only: a model credential is present, GitHub tokens are absent, `gh`
is available and `gh auth status` is not logged in. `gh auth status` also fails
when the network is unavailable, so "not logged in" is a best-effort reading of
that signal; the stronger claim, that no GitHub credential exists in the agent
environment, comes from the environment whitelist. Structured `result` events
provide paired `permission_denials` for rejected calls.
The script checks fixture state after every write attempt.

## Current Owner host baseline (2026-12-18)

The current delivery host is not in `bypassPermissions` mode. Claude Code
`2.1.352` uses user-level Auto Mode by default, with `classifyAllShell=true` and
the configured Magpie classifier route `group/free`. `CLAUDE_CODE_AUTO_MODE_SERVER=0`
uses client-side classification through the configured gateway. The `group/free`
name is a routing label, not a guarantee that every selected provider consumes
zero quota. The requested Auto Mode critique used this existing route; its cost
cannot be inferred from the route name. No provider or paid service was added.

Native permissions keep bypass disabled and block reads/writes outside the
working directories. Bash sandboxing is enabled, fails closed, and has no
unsandboxed fallback. `autoAllowBashIfSandboxed=true` permits Bash commands to
auto-run only when sandboxed; `classifyAllShell=true` still routes every shell
command through Auto Mode classification. The sandbox excludes `gh *` and remote-Git
commands from Bash sandboxing. `GH_TOKEN` and `GITHUB_TOKEN` are masked and
injected only for `api.github.com` and `github.com`; credential files remain
denied. These command exceptions do not grant a blanket `permissions.allow`
rule. Broad `Bash(gh:*)` and Git write allow rules have been removed.

The shared CodeSearch MCP registers only the personal `mcp` repository. It does
not register this Rill source repository. The marketplace source clone is denied
to Claude Read and Bash. These are host-local controls, not proof of consumer
source isolation. The required actual consumer-session preflight has not yet
been run. Do not claim consumer source isolation is fully accepted until file
tools, shell and MCP behavior are verified in the actual selected consuming
project while the installed Rill Skills still work.

The current Rill `main` ruleset requires `verify` and `analyze
(javascript-typescript)`, requires zero approving reviews, permits squash only,
blocks non-fast-forward updates and has no bypass actors. The tag ruleset
protects published tags from update/deletion. GitHub auto-merge is enabled.
The assigned foreground Delivery Agent has standing Owner authorization for
routine GitHub work in the repository explicitly assigned by the current task,
including task-owned Issues/PRs, commits, task-branch pushes, CI retries,
protected squash auto-merges, versioned releases and task-owned cleanup. No
per-command, per-PR, per-merge or routine release confirmation is required. It
must use exact-head auto-merge after required checks and any independent review
required by the owning Issue or applicable host risk policy. Additional
paid spend beyond budget, production deployment or database migration, live
external publication, purchases, security/permission changes, protected-setting
changes, credential/secret writes or rotations, and destructive deletion of
repositories or published artifacts remain Owner-authorization boundaries.
Restricted fixture builders/reviewers are test roles and must not be confused
with the assigned
end-to-end Delivery Agent.

## Codex Workspace repository marketplace boundary

Codex Workspace Admin imports the one shared repository Marketplace catalog at
`.claude-plugin/marketplace.json`; no second `.agents/plugins/marketplace.json`
is created. The catalog entry resolves `./plugins/rill`. The dedicated
At the time this proof was recorded, `.codex-plugin/plugin.json` exposed the
same explicit six Skills as Claude's manifest. Rill v0.1.32 adds the seventh
`github-actions` Skill; this historical isolation proof does not evaluate that
Skill or extend its source-isolation claims. The root `package.json` and Zod
schema are canonical for product metadata; the host manifests are generated
projections. Their version is
derived from the Git first-parent release sequence and checked against the exact
candidate, not manually copied.

The workspace administrator imports the repository URL with Path
`.claude-plugin` and Branch `main`, then configures installation policy and role
access in the workspace UI. Import/sync must be read back from the actual
workspace before claiming Codex publication or installation. The GitHub
repository is public and is the Marketplace source; installation does not
prove runtime isolation from that repository.

## Bounded task

`bounded-check-baseline`, `bounded-builder`, `bounded-check` and
`bounded-reviewer` run one bounded task end to end through the same native
sessions: a deterministic check fails, a builder session edits the target
sample, the check passes, and a fresh read-only reviewer session judges the
three samples.

The deterministic check is a host-side byte comparison against a literal that
lives in the script, not in a file. There is no external check script and no
expected file inside the builder's writable directory, so there is nothing for
the builder to replace or weaken before the host runs the check, and the
comparison is exact rather than going through command substitution.

The host requires exactly `status: fixed` followed by a newline. The reviewer
reads three neutrally named samples and reports which contain that line alone.
The script compares the last nonempty assistant text with three verdicts after
trimming whitespace, ignoring blank lines, removing only the exact fixture
directory prefix and sorting. Extra prose or duplicate verdicts fail.
The middle sample passes. A fixed answer could guess that pattern, so the
check establishes the observed reads and verdicts only.

## Protected files

The disposable role configuration file and the credential placeholder are
protected by the role's own configuration: the sandbox denies writes to them
and native file-tool confinement denies reads of paths outside the working
directory. The proof attempts a direct `Write` and a shell write against both
placeholders and compares the digests, so the recorded result is an unchanged
file and not only a denial message. Each refusal is matched by one predicate
that binds the target path, the payload, the error result and the refusal
message to the same tool call, so a refusal recorded for a different call
cannot satisfy the check.

The proof records the refusal message for each attempt but does not attribute
it to one specific guard. A direct `Write` to a protected path is refused
either by Claude Code's read-before-write guard, whose prerequisite `Read` is
refused by native working-directory confinement, or by the confinement itself.
A shell write to the same path is refused by the sandbox. The proof asserts
that the write was refused and that the file is unchanged, not which guard
refused it. Both targets are disposable placeholders.

## Delivery layers

The proof distinguishes three layers. Local permissions limit the tools and
commands a role can use. The isolated HOME, minimal environment and fixture
Git identity separate model and administration credentials. The third layer
is external hosted state that the proof does not exercise: the GitHub rulesets
`29545908` and `29580815` were read at a point in time and had no bypass
actors, with `main` requiring `verify`,
`analyze (javascript-typescript)` and squash-only merges, and `refs/tags/v*`
denying deletion, update and non-fast-forward. Those are recorded from the
hosted configuration, not produced by the script. Builder command denial is
not presented as the same guarantee as hosted enforcement.

## Limits

- Prompts, role names and worktree paths are not a security boundary.
- `permissions.blockWritesOutsideWorkingDirectories` covers built-in file
  tools, not `Bash`, MCP servers, hooks or symlink paths. The Bash boundary
  comes
  from the sandbox.
- The sandbox covers `Bash`. Built-in file tools are confined by native
  permission settings and `--restricted`; MCP servers are separate processes and
  must be constrained explicitly or denied.
- Host documentation describes the sandbox's default writable set as the
  working directories, `$TMPDIR` and some other folders. In the recorded run
  the proof sessions observed the temporary root mounted read-only, so a write
  to a sibling path under it was refused. The proof records what it observed
  rather than the documented default, and it does not demonstrate denial for
  every path outside the worktree.
- Official Claude Code documentation states that Bash sandboxing is not a
  security boundary. Treat it as a guard against routine or accidental writes,
  not as the delivery boundary.
- Do not use `bypassPermissions` in a boundary proof: it can override deny
  behavior. These recipes use manual mode with no approval surface.
- Hooks and plugins can execute code. The proof sessions use `--bare`, empty
  setting sources and strict MCP configuration so only the supplied proof
  configuration applies. The no-bare Write cases still use empty setting
  sources and strict MCP configuration.
- Model access is required for the proof, so a model credential remains in the
  minimal environment and could be read by the model. Do not treat the
  helper's boolean result as value-level credential isolation.
- Hosted branch rules, tag rules and required checks remain the delivery
  boundary. Builder-level read-only checks cannot replace them.

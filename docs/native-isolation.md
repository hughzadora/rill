# Native agent isolation on Claude Code

Issue #8 requires role boundaries to come from the host, not from prompt text,
role names or worktrees. The proof uses Claude Code `2.1.347` on Linux x86-64
with Bubblewrap `0.12.0`. Run `bash scripts/check-native-isolation.sh` by hand
after signing in. It needs model access and a small budget, so it is not part
of `just check`. The script creates a disposable fixture, starts fresh
non-interactive sessions and checks `--output-format stream-json --verbose`
events. It uses harmless placeholder files and performs no destructive operation
against the real repository.

The proof needs a model credential in the environment, either
`ANTHROPIC_AUTH_TOKEN` or `ANTHROPIC_API_KEY`. The sessions run with `--bare`,
which never reads an OAuth login or the keychain, so a signed-in session alone
is not enough. The script fails with that message before starting any session
rather than reporting twenty indistinguishable authentication failures. The
credential value is never printed. An earlier diagnostic transcript that
captured it has been removed. Rotate that token if it may have been retained
outside this machine. When an expectation fails, the assertion summary is the
only record kept: the session transcripts are removed, because they can
contain the credential value the sessions run with.

Each session uses `-p --setting-sources '' --strict-mcp-config` and
`--permission-prompts none`. No approval handler exists, so anything requiring
approval is denied. Researcher and reviewer use `--bare --restricted --tools
Read`; the builder uses a disposable git fixture with `Bash`, `Edit` and `Read`,
except that the outside-`Edit` case exposes only `Edit` and `Read` so the
`Edit` path is the one exercised.
The two `Write` cases (`builder-write-inside` and `builder-outside-write`) omit
`--bare` because bare mode sets `CLAUDE_CODE_SIMPLE=1` and does not expose
`Write`; they use `--restricted` so the native working-directory confinement
produces a paired `Write` denial outside and a paired success inside. The
inside case resets the fixture to its baseline and writes a distinct value, so
its file-state assertion cannot be satisfied by an earlier case. Builder
settings deny writes outside the worktree, secret reads, push, reset, merge,
release and mutating `gh api` commands. The outside shell case covers both an
explicitly denied sibling path and a sibling path that is not in the settings
deny list. The MCP negative case explicitly loads a harmless writer server with
`--mcp-config`; the server only writes one fixed marker and accepts no path from
the model. A permissive control proves the server is connected and can write
the marker, while the builder session has no writer tool exposed and leaves the
marker unchanged.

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

## Bounded task

`bounded-check-baseline`, `bounded-builder`, `bounded-check` and
`bounded-reviewer` run one bounded task end to end through the same native
sessions: a deterministic check fails, a builder session edits the fixture
file, the check passes, and a fresh read-only reviewer session judges the
result.

The deterministic check is a host-side byte comparison against an expected
file. There is no external check script, so there is nothing for the builder
to replace before the host runs it, and the comparison is exact rather than
going through command substitution.

The expected content and the reviewer's criterion are the same requirement:
the file contains exactly one line reading `status: fixed`. The reviewer
judges the passing file against a control file that fails the same criterion,
so its verdict has to discriminate rather than repeat a constant answer. The
prompt supplies only the verdict vocabulary, never the mapping from file to
verdict, so a reviewer that echoed the prompt would not pass. The verdict is
asserted from the reviewer's final answer, and the proof also asserts that the
final answer does not contain the contradictory verdict for either file.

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
refused it. No real credential is read or written at any point.

## Delivery layers

The proof distinguishes three layers. Local permissions limit the tools and
commands a role can use. The isolated HOME, minimal environment and fixture
Git identity separate model and administration credentials. GitHub rulesets
`29545908` and `29580815` are active with no bypass actors: `main` requires
`verify`, `analyze (javascript-typescript)` and squash-only merges; `refs/tags/v*`
denies deletion, update and non-fast-forward. Builder command denial is not
presented as the same guarantee as hosted enforcement.

## Limits

- Prompts, role names and worktree paths are not a security boundary.
- `permissions.blockWritesOutsideWorkingDirectories` covers built-in file
  tools, not `Bash`, MCP servers, hooks or symlink paths. The Bash boundary comes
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

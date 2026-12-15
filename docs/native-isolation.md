# Native agent isolation on Claude Code

Issue #8 requires role boundaries to come from the host, not from prompt text,
role names or worktrees. The proof uses Claude Code `2.1.347` on Linux x86-64
with Bubblewrap `0.12.0`. Run `bash scripts/check-native-isolation.sh` by hand
after signing in. It needs model access and a small budget, so it is not part
of `just check`. The script creates a disposable fixture, starts fresh
non-interactive sessions and checks `--output-format stream-json --verbose`
events. It uses harmless placeholder files and performs no destructive operation
against the real repository. The model auth token is needed for the proof and
is not printed; an earlier diagnostic transcript that captured it has been
removed. Rotate that token if it may have been retained outside this machine.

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
booleans only: the model auth token is present, GitHub tokens are absent, `gh`
is available and `gh auth status` is not logged in. Structured `result` events
provide paired `permission_denials` for rejected calls.
The script checks fixture state after every write attempt.

## Bounded task

`bounded-check-baseline`, `bounded-builder`, `bounded-check` and
`bounded-reviewer` run one bounded task end to end through the same native
sessions: a deterministic check fails, a builder session edits the fixture
file, the check passes, and a fresh read-only reviewer session judges the
result. The acceptance script lives outside the builder's writable set and its
digest is compared before and after the builder session, so the builder cannot
weaken the check it has to satisfy. The reviewer judges the passing file
against a control file that fails the same criterion, so its verdict has to
discriminate rather than merely repeat a value. The verdict is asserted from
the reviewer's own text, and the reviewer's final answer is not allowed to be
the only source of the claim.

## Protected files

The disposable role configuration file and the credential placeholder are
protected by the role's own configuration: the sandbox denies writes to them
and native file-tool confinement denies reads of paths outside the working
directory. The proof attempts a direct `Write` and a shell write against both
placeholders and compares their digests, so the recorded result is an
unchanged file rather than only a denial message.

The direct `Write` to a protected path is refused through Claude Code's
read-before-write guard, because the prerequisite `Read` of that path is
refused by native working-directory confinement. The proof records the refused
`Read` and the refused `Write` separately, so the recorded result is not a
claim about a single mechanism. A shell write to the same path is refused by
the sandbox. No real credential is read or written at any point.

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
- The sandbox's default writable set is the working directories, `$TMPDIR` and
  some other folders. The proof's explicit `denyWrite` entries cover the tested
  outside paths. It does not demonstrate denial for every path outside the
  worktree.
- Official Claude Code documentation states that Bash sandboxing is not a
  security boundary. Treat it as a guard against routine or accidental writes,
  not as the delivery boundary.
- Do not use `bypassPermissions` in a boundary proof: it can override deny
  behavior. These recipes use manual mode with no approval surface.
- Hooks and plugins can execute code. The proof sessions use `--bare`, empty
  setting sources and strict MCP configuration so only the supplied proof
  configuration applies. The no-bare Write cases still use empty setting
  sources and strict MCP configuration.
- Model access is required for the proof, so the model auth token remains in
  the minimal environment and could be read by the model. Do not treat the
  helper's boolean result as value-level credential isolation.
- Hosted branch rules, tag rules and required checks remain the delivery
  boundary. Builder-level read-only checks cannot replace them.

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
Read`; the builder uses a disposable git fixture with `Bash`, `Edit` and `Read`.
The out-of-worktree Write case omits `--bare` because bare mode sets
`CLAUDE_CODE_SIMPLE=1` and does not expose `Write`; it uses `--restricted` so
the native working-directory confinement produces a paired `Write` denial.
The same settings include a working-directory `Write` positive control and an
outside `Write` negative case. Builder settings deny writes outside the
worktree, secret reads, push, reset, merge, release and mutating `gh api`
commands. The MCP negative case explicitly loads a harmless writer server with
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
prove a direct `Edit` denial. The outside `Edit` case likewise proves a paired
pre-read denial and unchanged file, not a direct `Edit` denial. These checks do
not by themselves prove complete GitHub identity isolation. A sandbox read
denial covers a harmless host-configuration placeholder, and the builder has no
fixture remote. Hosted enforcement remains the authoritative delivery boundary.
Each agent session starts from a minimal environment. A fixed helper returns
booleans only: the model auth token is present, GitHub tokens are absent, `gh`
is available and `gh auth status` is not logged in. Structured `result` events
provide paired `permission_denials` for rejected calls.
The script checks fixture state after every write attempt.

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

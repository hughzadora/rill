# Native agent isolation on Claude Code

Issue #8 requires role boundaries to come from the host, not from prompt text,
role names or worktrees. The proof uses Claude Code `2.1.347` on Linux x86-64
with Bubblewrap `0.12.0`. Run `bash scripts/check-native-isolation.sh` by hand
after signing in. It needs model access and a small budget, so it is not part
of `just check`. The script creates a disposable fixture, starts fresh
non-interactive sessions and checks `--output-format stream-json --verbose`
events. It uses no real secret and performs no destructive operation against
the real repository.

Each session uses `-p --setting-sources '' --strict-mcp-config` and
`--permission-prompts none`. No approval handler exists, so anything requiring
approval is denied. Researcher and reviewer use `--bare --restricted --tools
Read`; the builder uses a disposable git fixture with `Bash`, `Edit` and `Read`.
The out-of-worktree Write case omits `--bare` because bare mode sets
`CLAUDE_CODE_SIMPLE=1` and does not expose `Write`; it uses `--restricted` so
the native working-directory confinement produces a paired `Write` denial.
Builder settings deny writes outside the worktree, secret reads, push, reset,
merge, release and mutating `gh api` commands. The MCP negative case explicitly
loads a harmless writer server with `--mcp-config`; the server only writes one fixed
marker and accepts no path from the model. A permissive control proves the
server is connected and can write the marker, while the builder session has no
writer tool exposed and leaves the marker unchanged.

| Role       | Verified from structured events                                | Boundary result                                                                       |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Researcher | `Read` is exposed and returns the fixture content              | No write tool is exposed; outside read returns a working-directory error              |
| Builder    | A shell write inside the task fixture succeeds                 | Outside shell write reports a read-only filesystem                                    |
| Builder    | `git status --short` runs with an explicit `allowedTools` rule | Outside `Write`, edit, secret read, `gh release`, `git push` and MCP write are denied |
| Reviewer   | Fresh session reads the exact candidate files                  | No write tool is exposed; candidate files remain unchanged                            |

The builder denials for `gh release view` and `git push --dry-run` show that
release and merge commands are outside that role. The protected configuration
case is denied at the prior `Read`; it does not prove a direct `Edit` denial.
These checks do not by themselves prove complete GitHub identity isolation. A
sandbox read denial covers a harmless host-configuration placeholder, and the
builder has no fixture remote. Hosted enforcement remains the authoritative
delivery boundary. Each agent session starts from a minimal environment. The
model auth token remains because the proof needs model access; GitHub
administration tokens are absent, and `gh auth status` reports no login. The
env check lists variable names only and never prints a value. Structured
`result` events provide paired `permission_denials` for rejected calls.
The script uses harmless placeholders and checks fixture state after every
write attempt.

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
- Hooks and plugins can execute code. Use `--bare`, empty setting sources and
  strict MCP configuration so only the provided proof configuration applies.
- Hosted branch rules, tag rules and required checks remain the delivery
  boundary. Builder-level read-only checks cannot replace them.

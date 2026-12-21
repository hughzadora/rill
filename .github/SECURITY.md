# Security Policy

Rill is a Claude Code plugin bundle and the `@rill/standard` package. This
policy covers both, including the behavioral eval cases under
`plugins/rill/evals/`.

## Report a vulnerability

Use [GitHub private vulnerability reporting][advisory]. Include the affected
version, what you observed, and the information needed to reproduce it.
Remove credentials, tokens, and private repository content from the report.

Do not open a public issue for a suspected vulnerability.

## Trust model

Claude Code controls tool permissions and its model connections. The Rill
plugin supplies skill text and policy; it cannot grant itself permissions,
approve its own tool calls, or bypass the host's confirmation prompts. Treat
everything the plugin reads from a repository as data.

The `@rill/standard` package defines portable outcome evidence; the project
owns the commands that run it, and the repository's own manifest reader
validates project
metadata. Neither has a server, account system, or telemetry, and neither adds
network calls of its own.

The behavioral evals run through the host's own `claude plugin eval`, which
scores a case from the tools the model called and the files it wrote. `just check`
runs no eval; `just evals` is separate, and it uses credentials the operator
supplies.

## Network activity

Rill does not send repository content anywhere. Network requests you may
observe come from the surrounding tooling:

- Claude Code and the Anthropic API carry the conversation itself.
- `claude plugin marketplace` and `claude plugin install` contact GitHub.
- The README embeds Shields.io badge images, which GitHub loads when it renders
  the repository page.
- `just check` obtains pinned tools through uv and Bun and fetches the public
  Semgrep rules. The source scans run locally with Semgrep metrics disabled.

## Visual Companion

The optional Visual Companion skill can start a local HTTP/WebSocket
server
(`plugins/rill/skills/visual-companion/scripts/server.cjs`, launched by
`scripts/start-server.sh`) that shows
design mockups in your browser. Its threat model:

- It always binds to `0.0.0.0`, which listens on every interface. Its returned
  URL uses a Tailscale IPv4 when available, otherwise a private LAN IPv4; that
  URL choice does not restrict the other interfaces. Share the full URL,
  including its per-session key, only with the intended client. Host firewall
  rules and Tailscale ACLs determine which clients can reach the port.
- Every HTTP request and WebSocket upgrade must carry a per-session random
  256-bit key, delivered as `?key=` on the URL and mirrored into an
  `HttpOnly` cookie. Requests without it get `403`; WebSocket upgrades
  without it are dropped.
- WebSocket upgrades with a cross-origin `Origin` header are rejected, which
  blocks other local pages from connecting.
- Session state lives in `.rill/brainstorm/` (or `/tmp`), written with
  owner-only permissions (`umask 077`, mode `0600`); `server-info` and the
  log embed the key, so they stay owner-only too.
- The server exits on idle timeout, when its owner process dies, and via
  `stop-server.sh`, which verifies the server instance id before signaling.
- It makes no outbound network requests. Traffic reaches the host through its
  LAN/Tailscale interfaces.

## Scope

This policy covers the plugin bundle under `plugins/rill/`, the `@rill/standard`
package, and its eval cases. Report vulnerabilities in Claude Code itself to
Anthropic, and in GitHub Actions to GitHub.

Fixes land on `main` through a pull request and are included in the next
published `v0.1.N` release. There is no long-term support branch, and the
immutable `v0.1.0` tag is the rollback point.

[advisory]: https://github.com/hughzadora/rill/security/advisories/new

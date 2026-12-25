# Rill engineering handbook

Use this policy with the consuming project's instructions and native controls. The installed plugin contains the full policy. Consumers need no maintainer checkout, registry package or service.

## Scope and authority

- Read the owning Issue and all comments, linked PR discussion, reviews and unresolved threads. Check relationships and reconcile later Owner decisions. The Issue body owns requirements and authorization. The PR owns implementation, exact candidate, verification, findings, limitations and recovery. Keep a single current checkpoint there if interrupted. Verify the worktree, branch and head before resuming.
- Resolve routine choices independently. Bundle material product, contract and budget decisions in the host's structured choice interface. Preserve existing grants. Obtain explicit authority for additional spend, purchases, destructive deletion, protected settings, credential changes, production migration or deployment and live publication. Stop a denied operation, keep the exact denial and continue independent work. Skills cannot confer permissions or enforce isolation.
- Prefer the [original pstack](https://github.com/cursor/plugins/blob/main/pstack/README.md) workflow where installed and authorized. Check actual host commands and budget first. Otherwise work directly with the host and project tools below. One agent can own the whole delivery. Architect and Advisor are optional. Require independent review only for a named contract or material risk, on the exact candidate.
- Keep small experiments bounded and report their actual limits. Split larger work only at independently verifiable outcomes. Strengthen architecture and types first, then tests, lint and CI, then minimal Skills. Diagnose failures before retrying. Change the hypothesis or add evidence. After two unsuccessful same-cause attempts switch strategy or report the blocker.

## Mandatory outcomes

Inspect the project's manifests, locks, hooks, CI and available tools. Map each applicable outcome to an owner, native check and current evidence. Preserve the quality floor when changing tools and demonstrate equivalent assurance.

- Enforce formatting, lint, types, tests, dependency and workflow security, privacy, accessibility, reliability, recovery and release gates. Exercise real user behavior, invalid input, permission failures, interruption and rollback where relevant. Run Gitleaks on history and working files. Redact output and exclude secrets, private identifiers, paths and customer data from public records and artifacts.
- Check EditorConfig encoding, line endings, indentation and final newlines. For TypeScript run Knip for unused files and dependencies and dependency-cruiser for forbidden edges. Fail on violations. Use native Git hooks and CI, including commitlint for Conventional Commits with nonempty `Why:` and `How:` sections.
- Maintain a navigable README with identity, value, accurate status badges, supported features and platforms, reproducible setup and use, a helpful diagram or screenshot with text equivalent, development, support, recovery and license links. Include **Acknowledgments** naming original authors, sources, adaptations and asset provenance. Preserve licenses. Check documentation structure, repository navigation and relative links.

## Reference defaults

Keep compatible stable pins and locks under project control, independent of plugin versions. Preserve upstream defaults where the project delegates them. For JS/TS the reference uses Bun, Oxlint, a tested Oxfmt pin, tsrs, mise and Lefthook, with Turborepo for workspace tasks. Reserve Node for dependency-cruiser compatibility in this reference. Python defaults to uv, Ruff, ty and pytest. Rust uses Cargo, rustfmt and clippy. Use upstream Bench for ERP, GitHub for collaboration and Cloudflare where applicable. Adapt to the project's supported stack and real boundaries.

## Integration and recovery

- Use a task branch and PR. Never push development directly to default, bypass protections, self-approve or force a merge. Run local gates and required hosted checks on the exact candidate. Recheck the head before integration and repeat affected evidence and required review after changes. CI, advice and independent review serve different purposes.
- Only explicitly permitted external checks, delivery or review may remain unverified in a draft after local gates pass. Missing, stale, blocked or failed mandatory evidence prevents acceptance. Verify version, artifact contents, integrity, provenance and recovery before authorized release. Preserve immutable releases. Publication and live deployment require separate authority.
- Preserve existing integrations until replacement behavior and rollback are proven. Test migration and recovery in isolation. Keep data recovery separate from code rollback. Document remaining limitations and distinguish implementation, verification, publication and Owner acceptance.

## Acknowledgments

These compact Skills adapt earlier Rill work. Source pins identify the credited methods. No upstream workflow installation is bundled.

- Jesse Vincent's [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) informs option comparison, testable plans and visual comparison ([MIT](superpowers-LICENSE)).
- [Matt Pocock's Skills](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf) inform dependency-ordered decision review ([MIT](mattpocock-skills-LICENSE)).
- Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) informs execution principles and optional upstream routing ([MIT](pstack-LICENSE)).
- yuwen-cool's [actions-speedup](https://github.com/yuwen-cool/actions-speedup/tree/58ff99879eb3644566889831caf056f016bb3888) informs workflow timing and code-level diagnosis ([MIT](actions-speedup-LICENSE)).

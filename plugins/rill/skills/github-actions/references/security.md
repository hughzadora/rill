# GitHub Actions security baseline

## Threat model

Every workflow event has an actor, source ref, payload and token context. A fork
PR can control its code, branch name, commit metadata, test scripts, build
hooks, filenames and generated artifacts. A same-repository PR is still
untrusted unless its author and change are trusted under the repository's
policy. Treat third-party actions, caches, artifacts, reusable workflows,
containers and self-hosted runners as supply-chain boundaries.

## Token and permission boundaries

- Set `permissions: {}` at workflow scope where possible, then grant minimum
  job-level scopes.
- Use `contents: read` for checkout/verification unless a specific step requires
  more.
- Keep `contents: write`, `actions: write`, `packages: write`, `id-token: write`
  and release/deployment permissions in isolated trusted jobs.
- Never use a PAT where a scoped `GITHUB_TOKEN` or OIDC is sufficient.
- Do not persist checkout credentials unless required; set `persist-credentials:
  false` for jobs that do not push.
- Never write credentials, deploy keys, repository secrets or protected settings
  as part of routine workflow maintenance.

## Event trust

- Do not checkout and execute PR-controlled code in `pull_request_target`.
- A `workflow_run` workflow may have elevated permissions. Do not treat upstream
  artifacts, caches, branch names or outputs as trusted; validate provenance and
  avoid executing artifact contents.
- Fork PRs must not receive secrets or privileged runner access.
- Validate dispatch inputs, refs and environment names against allowlists before
  using them.
- Do not interpolate user-controlled event strings into shell code. Use
  environment variables and strict quoting.

## Third-party actions and supply chain

- Pin every third-party action to a full 40-character commit SHA. Keep a version
  comment for maintainers.
- Verify the SHA belongs to the intended upstream repository/tag; inspect the
  action manifest, release notes, source changes and transitive dependencies.
- Prefer GitHub-maintained or well-maintained upstream actions over unreviewed
  convenience actions.
- Keep action versions current through Dependabot or an equivalent reviewed
  update process; do not blindly accept major upgrades.
- Pin containers by immutable digest where practical. Keep build provenance and
  SBOM/attestation contracts where required.
- Avoid unpinned `uses: owner/repo@main`, floating tags and remote scripts piped
  into a shell.

## Historical release tag permissions

GitHub requires workflow-modification authorization when a release or tag
points to a historical commit whose `.github/workflows` files differ from the
current default branch. The built-in Actions `GITHUB_TOKEN` cannot receive
`Workflows: write`; adding `contents: write` does not solve this case.

Keep the existing protected Release workflow and isolate its publisher job.
When this permission is required, use a fine-grained PAT restricted to the one
repository with only `Contents: write` and `Workflows: write`, stored as a
repository Actions secret. Never use a classic broad PAT, create a new GitHub
App without Owner direction, grant Ruleset bypass, or weaken immutable release
verification. The Owner creates and stores the credential; agents never handle
its value. If the secret is missing, stop before publication.

## Secrets and OIDC

Use GitHub Environments to scope production secrets and deployment protections.
Prefer OIDC federation with audience/subject restrictions over long-lived cloud
keys. Never echo secrets, include them in job outputs, write them to artifacts
or expose them to untrusted scripts. Masking does not protect transformed
secrets or all derived values. Use short-lived credentials and rotate only
through the Owner-authorized credential process.

## Cache and artifact poisoning

Caches can cross branches under documented scope rules. Do not let an untrusted
PR write a cache later consumed by a privileged release/deploy job. Avoid
sharing writable caches between self-hosted runners. Verify artifact producer
run, workflow, commit, repository, event and digest before consuming it. Never
execute an artifact from an untrusted producer in a privileged context.

## Self-hosted runners

Assume a runner can access everything available to its process and host. Use
ephemeral, isolated machines for untrusted jobs. Do not expose internal
networks, cloud metadata, Docker sockets, host credentials, persistent writable
caches or production secrets to untrusted code. A private repository does not
make every contributor trusted. Do not change runner groups, labels, permissions
or protected settings without Owner authorization.

## Security verification after edits

Review event/actor trust, permissions at workflow and job scope, token
persistence, secret availability, shell injection, action SHA pinning,
cache/artifact trust, runner isolation, environment protection and OIDC subject
constraints. Run actionlint and applicable CodeQL/Semgrep/repository checks. A
green CI run does not replace this review.

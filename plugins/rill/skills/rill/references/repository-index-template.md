# Repository Index

Use this map to find the owner of a responsibility and the right next step.
For a small repository, a concise structure section in README may be sufficient.

## Product and documentation

| Path        | Responsibility                       | When to use                         |
| ----------- | ------------------------------------ | ----------------------------------- |
| `README.md` | Product overview and first use       | Evaluate or start using the product |
| `docs/`     | Focused user and maintainer guidance | Follow a detailed workflow          |

## Applications and packages

| Path                | Responsibility                        | When to use                    |
| ------------------- | ------------------------------------- | ------------------------------ |
| `apps/example/`     | Replace with a real application owner | Work in that application       |
| `packages/example/` | Replace with a real package contract  | Change or consume that package |

## Configuration and contracts

| Path                | Responsibility                                            | When to use                      |
| ------------------- | --------------------------------------------------------- | -------------------------------- |
| `path/to/authority` | Name the authoritative schema or native settings contract | Change or validate its consumers |

Include actual defaults, scope and precedence in the linked authoritative
contract documentation. Do not mirror the schema here.

## Agent instructions

| Path        | Responsibility                     | When to use                |
| ----------- | ---------------------------------- | -------------------------- |
| `AGENTS.md` | Repository-wide agent constraints  | Before agent work          |
| `.claude/`  | Host-specific guidance, if present | Use the named host adapter |

## Development and release

| Path                 | Responsibility                           | When to use                      |
| -------------------- | ---------------------------------------- | -------------------------------- |
| `justfile`           | Existing task entry points               | Run the documented task          |
| `scripts/`           | Build, package or release implementation | Diagnose release workflow        |
| `.github/workflows/` | Hosted verification and publication      | Inspect CI or release automation |

List only paths that exist and commands that are supported. Link the contribution
guide for setup, branch, check, review and cleanup procedure.

## Security and recovery

| Path                     | Responsibility                                  | When to use                       |
| ------------------------ | ----------------------------------------------- | --------------------------------- |
| `SECURITY.md`            | Vulnerability reporting and security boundaries | Report or assess a security issue |
| `path/to/recovery-guide` | Replace with the actual recovery authority      | Restore a known-good state        |

## Contribution and decisions

| Path                                         | Responsibility                | When to use                         |
| -------------------------------------------- | ----------------------------- | ----------------------------------- |
| `CONTRIBUTING.md`                            | Contribution workflow         | Prepare a change for review         |
| `https://github.com/owner/repository/issues` | Scope, decisions and evidence | Find accepted work and report a gap |

Remove nonexistent entries, empty sections and placeholders when adapting this
example. Keep the index selective and non-authoritative: link to the owner of
each contract rather than duplicating it. Follow `documentation.md`.

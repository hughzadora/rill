# Upstream provenance and Rill adaptations

- Project: [yuwen-cool/actions-speedup](https://github.com/yuwen-cool/actions-speedup)
- Source commit: `58ff99879eb3644566889831caf056f016bb3888`
- License: MIT; see `LICENSE` (copyright remains with the upstream author).
- Source tree: `SKILL.md`, `README.md`, `README.zh-CN.md`, `references/checklist.md`,
  `references/code-layer.md`, `scripts/ci_diagnose.py`, `scripts/ci_profile.py`,
  `scripts/test_scripts.py`, `scripts/test_times.py`, `scripts/workflow_scan.py`,
  `evals/results.md` and `evals/trigger_cases.jsonl`.

Rill retains the upstream diagnostic method, 16-item breadth checklist,
code-layer inspection guide, diagnostic scripts, offline tests and evaluation
record. The evaluation record is historical upstream evidence only; it is not a
Rill benchmark or a claim about Rill's performance.

Rill-specific adaptations:

1. `ci_profile.py` defaults its GitHub API call ceiling to 100 through
   `RILL_GH_API_CALL_LIMIT`. Raising the limit requires explicit Owner
   authorization. The offline suite tests both the default and override.
2. `workflow_scan.py` discovers job keys at any consistent YAML indentation,
   rather than assuming exactly two spaces. The offline workflow fixture uses
   four-space indentation to prevent regressions.
3. Python scripts are formatted to Rill's four-space EditorConfig baseline and
   pass the pinned Ruff checks. Shebang-bearing scripts are executable.
4. The upstream workflow scanner's Python compatibility and explicit
   subprocess return-code handling are preserved; documented lint suppressions
   retain Python 3.9 UTC timestamp parsing and intentional numeric normalization.
5. Upstream Markdown prose is retained with only small structural lint fixes.
   Rill's Markdown gate exempts this vendor directory from MD013 line length
   only; every other Markdown rule still applies.
6. Rill-specific policy is appended to the vendored Skill/READMEs where useful.
   The parent Rill `github-actions` Skill is authoritative for authorization,
   `gh act` opt-in, privacy, Actions-minute budgeting and lifecycle policy.

The vendored scripts are read-only against GitHub but use the authenticated
`gh` CLI and download job logs. They can consume API quota and local storage.
Use narrow run windows and workflow filters, respect the 100-call default, and
redact private log content before sharing.

set dotenv-load := false
set shell := ["bash", "-euo", "pipefail", "-c"]
export TURBO_TELEMETRY_DISABLED := "1"
export SEMGREP_SEND_METRICS := "off"
export UV_PYTHON := `jq -r .python toolchain/versions.json`
export UV_MANAGED_PYTHON := "1"
# Every path a recipe needs comes from src/layout.ts, so a workspace move edits
# one file. just evaluates these only when a recipe uses them.
plugin_dir := `bun src/layout.ts plugin_dir`
standard_dir := `bun src/layout.ts standard_dir`

install: toolchain
    bun install --frozen-lockfile
    uv python install "$UV_PYTHON"

toolchain:
    test "$(uname -sm)" = 'Linux x86_64'
    test "$(bun --version)" = "$(<.bun-version)"
    jq -e --arg pin "bun@$(<.bun-version)" '.packageManager == $pin' package.json
    bun toolchain/check-bootstrap.ts

pins: build
    bun toolchain/check-pins.ts

[positional-arguments]
commits base head: build
    bun --bun run commitlint --from "$1" --to "$2" --verbose

check: toolchain workflow-lint action-pins build pins metadata-check release-versions lint shell secrets editorconfig format-check typecheck architecture deadcode markdown spelling toml python test semgrep plugin-validate

# Packaging fails closed on drift; this catches it on the live tree instead.
release-versions: build
    bun scripts/check-release-versions.ts --source

[positional-arguments]
standard-pack destination:
    bun scripts/package-standard.ts "$1"

# Behavioral evals use the host's own runner. They need a signed-in account and
# network access, so they are never part of check. The tool must name a model:
# the routing names this host serves are not the ones a plugin ships with.
evals model="claude-haiku-5-5":
    bun x --bun "@anthropic-ai/claude-code@$(jq -r '."claude-code"' toolchain/versions.json)" \
      plugin eval "{{plugin_dir}}" --runs 1 --threshold 1.0 --no-publish --trust-plugin \
      --scaffold --max-cost-usd 0.50 --model {{model}} --judge-model {{model}} \
      --ablation none --allow-tools Read Write Glob Grep Skill

# Interactive pty smoke test for the Rill workflow. Needs a signed-in account,
# so it is never part of check. Pass a case name to run just that case.
[positional-arguments]
smoke case="":
    bash scripts/smoke-workflow.sh "{{case}}"

test: build
    #!/usr/bin/env bash
    set -euo pipefail
    bun test ./test ./scripts
    uv run --no-project --python "$UV_PYTHON" python plugins/rill/skills/github-actions/references/upstream/actions-speedup/scripts/test_scripts.py
    bun --bun run turbo run test

lint:
    bun --bun run oxlint -c .oxlintrc.json .

format-check:
    bun --bun run oxfmt --check -c oxfmt.json .

format:
    bun --bun run oxfmt -c oxfmt.json .

build:
    bun --bun run turbo run build

api:
    bun --bun run turbo run dev --filter=@rill/api

metadata-sync: build
    bun run sync:metadata

metadata-check: build
    bun run check:metadata

typecheck: build
    bun --bun run tsrs --noEmit
    bun --bun run turbo run typecheck

# The upstream dependency-cruiser CLI hangs after reporting under Bun 1.5.0.
# Use its supported Node host only for this gate; the workspace uses Bun.
architecture:
    test "$(node --version)" = "v$(jq -r .node toolchain/versions.json)"
    node node_modules/.bin/depcruise --validate .dependency-cruiser.cjs .

deadcode:
    bun --bun run knip

workflow-lint:
    bash toolchain/tool.sh actionlint

action-pins:
    bun scripts/check-actions.ts

[positional-arguments]
release-sequence main-tip:
    bun scripts/release-sequence.ts "$1"

[positional-arguments]
release-package commit destination:
    bun scripts/package-release.ts "$1" "$2"

# The Python-distributed tools run through uv, which pins the version without a
# local install. The release-binary tools go through toolchain/tool.sh.
markdown: toolchain
    uv tool run --from "rumdl==$(jq -r .rumdl toolchain/versions.json)" rumdl check . --exclude plugins/rill/skills/github-actions/references/upstream/actions-speedup
    uv tool run --from "rumdl==$(jq -r .rumdl toolchain/versions.json)" rumdl check plugins/rill/skills/github-actions/references/upstream/actions-speedup --disable MD013

spelling: toolchain
    uv tool run --from "typos==$(jq -r .typos toolchain/versions.json)" typos --hidden --exclude .git --exclude node_modules .

toml: toolchain
    git ls-files -z --cached --others --exclude-standard -- '*.toml' | xargs -0 uv tool run --from "tombi==$(jq -r .tombi toolchain/versions.json)" tombi lint --offline --

python: toolchain
    git ls-files -z --cached --others --exclude-standard -- '*.py' '*.pyi' '*.pyw' '*.ipynb' | xargs -0 -r uv tool run --from "ruff==$(jq -r .ruff toolchain/versions.json)" ruff check --

semgrep: semgrep-custom semgrep-public

secrets: secrets-gitleaks

[positional-arguments]
secrets-gitleaks:
    bash toolchain/tool.sh gitleaks git --redact --exit-code 1 --verbose .
    bash toolchain/tool.sh gitleaks dir --redact --exit-code 1 --verbose .

editorconfig:
    #!/usr/bin/env bash
    set -euo pipefail
    test -f .editorconfig || { echo "editorconfig: .editorconfig is mandatory" >&2; exit 1; }
    bash toolchain/tool.sh editorconfig-checker

shell:
    #!/usr/bin/env bash
    set -euo pipefail
    temp="$(mktemp -d)"; trap 'rm -rf "$temp"' EXIT
    git ls-files -z --cached --others --exclude-standard -- '*.sh' '*.bash' > "$temp/scripts.list"
    mapfile -d '' scripts < "$temp/scripts.list"
    if [ "${#scripts[@]}" -eq 0 ]; then
      echo "shellcheck: no shell scripts to check"
    else
      bash toolchain/tool.sh shellcheck --severity=style "${scripts[@]}"
    fi

semgrep-custom: toolchain
    #!/usr/bin/env bash
    set -euo pipefail
    targets_file="$(mktemp)"
    trap 'rm -f "$targets_file"' EXIT
    git ls-files -z --cached --others --exclude-standard -- \
      '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' '*.mts' '*.cts' > "$targets_file"
    mapfile -d '' targets < "$targets_file"
    if [ "${#targets[@]}" -eq 0 ]; then
      echo "semgrep: no source files to scan" >&2
      exit 1
    fi
    uv tool run --from "semgrep==$(jq -r .semgrep toolchain/versions.json)" \
      semgrep scan --config .semgrep/no-cheating.yaml --metrics=off --disable-version-check \
      --error --disable-nosem --json "${targets[@]}" |
      jq -e 'if .results == [] and .errors == [] and .skipped_rules == [] and (.paths.scanned | type == "array" and length > 0) then (.paths.scanned | length) else error({results,errors,skipped_rules}|tostring) end'

# 这三个 Pro 规则在 CE 上只返回内部错误，不能执行；保留全部社区规则。
semgrep-public: toolchain
    uv tool run --from "semgrep==$(jq -r .semgrep toolchain/versions.json)" semgrep scan \
      --config p/default --metrics=off --disable-version-check --error --strict --jobs 1 \
      --exclude-rule javascript.crypto-js.cryptojs-weak-algorithm.cryptojs-weak-algorithm \
      --exclude-rule javascript.express.web.cors-default-config-express.cors-default-config-express \
      --exclude-rule javascript.koa.web.cors-default-config-koa.cors-default-config-koa \
      --json . | jq -e 'if .results == [] and .errors == [] and .skipped_rules == [] and (.paths.scanned | type == "array" and length > 0) then (.paths.scanned | length) else error({results,errors,skipped_rules}|tostring) end'

plugin-validate:
    bun x --bun "@anthropic-ai/claude-code@$(jq -r '."claude-code"' toolchain/versions.json)" plugin validate . --strict
    bun x --bun "@anthropic-ai/claude-code@$(jq -r '."claude-code"' toolchain/versions.json)" plugin validate "{{plugin_dir}}"

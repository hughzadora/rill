"""Create a stable ZIP containing the shared Claude and Codex plugin payloads."""

import stat
import sys
import zipfile
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("Usage: package-plugin-zip.py <plugin-directory> <output.zip>")

source = Path(sys.argv[1]).resolve(strict=True)
output = Path(sys.argv[2]).resolve()
claude_manifest = source / ".claude-plugin" / "plugin.json"
codex_manifest = source / ".codex-plugin" / "plugin.json"
if not claude_manifest.is_file():
    raise SystemExit("Claude Code plugin manifest is missing")
if not codex_manifest.is_file():
    raise SystemExit("Codex compatibility manifest is missing")

if not (source / "skills").is_dir() or not any((source / "skills").glob("*/SKILL.md")):
    raise SystemExit("No packaged Skills were found")

with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_STORED) as archive:
    for path in sorted(source.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(source).as_posix()
        info = zipfile.ZipInfo(relative, date_time=(1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_STORED
        info.external_attr = (stat.S_IFREG | (path.stat().st_mode & 0o777)) << 16
        archive.writestr(info, path.read_bytes())

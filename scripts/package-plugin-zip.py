"""Create a stable ZIP of the staged Claude Code plugin."""

import stat
import sys
import zipfile
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("Usage: package-plugin-zip.py <plugin-directory> <output.zip>")

source = Path(sys.argv[1]).resolve(strict=True)
output = Path(sys.argv[2]).resolve()
if not (source / ".claude-plugin" / "plugin.json").is_file():
    raise SystemExit("Plugin manifest is missing")

with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_STORED) as archive:
    for path in sorted(source.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(source).as_posix()
        info = zipfile.ZipInfo(relative, date_time=(1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_STORED
        info.external_attr = (stat.S_IFREG | (path.stat().st_mode & 0o777)) << 16
        archive.writestr(info, path.read_bytes())

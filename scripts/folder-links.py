#!/usr/bin/env python3
"""Point cloned-page links at folder URLs (services/) instead of
services/index.html, so the address bar shows clean URLs. Idempotent."""
import pathlib
import re

PAT = re.compile(r"(href=[\"'])((?:\.\./)*(?:[\w.\-]+/)*)index\.html(#[^\"']*)?([\"'])")
n = 0
for f in pathlib.Path("public").rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    t = PAT.sub(lambda m: m.group(1) + (m.group(2) or "./") + (m.group(3) or "") + m.group(4), s)
    if t != s:
        f.write_text(t, encoding="utf-8")
        n += 1
print(f"folder-links: {n} files changed")

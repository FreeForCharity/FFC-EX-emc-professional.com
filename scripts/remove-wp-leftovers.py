#!/usr/bin/env python3
"""Remove WordPress plugin pieces that cannot work on a static host.

- Smush "detector" script: POSTs to /wp-admin/admin-ajax.php (405 on Pages).
- Branda cookie notice: a second cookie banner on top of the FFC one; its
  Accept button posts to admin-ajax and never remembers the choice, so the
  banner came back on every page. The FFC cookie notice replaces it.

Idempotent. Run from the repo root: python3 scripts/remove-wp-leftovers.py
"""
import pathlib, re

PATTERNS = [
    r"<script[^>]*id=\"smush-detector-js-extra\"[^>]*>.*?</script>\n?",
    r"<script[^>]*id=\"smush-detector-js\"[^>]*>\s*</script>\n?",
    r"<link[^>]*id='branda-cookie-notice-front-css'[^>]*>\n?",
    r"<style[^>]*id=\"branda-cookie-notice-css\"[^>]*>.*?</style>\n?",
    r"<script[^>]*id=\"branda-cookie-notice-front-js-extra\"[^>]*>.*?</script>\n?",
    r"<script[^>]*id=\"branda-cookie-notice-front-js\"[^>]*>\s*</script>\n?",
    r"<div id=\"branda-cookie-notice-wrap\".*?</div></div></div></div>",
]
changed = 0
for f in pathlib.Path("public").rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    t = s
    for p in PATTERNS:
        t = re.sub(p, "", t, flags=re.S)
    if t != s:
        f.write_text(t, encoding="utf-8")
        changed += 1
print(f"remove-wp-leftovers: {changed} files changed")

#!/usr/bin/env python3
"""Make the copied site's root-absolute local URLs page-relative.

The httrack clone and the Hummingbird/font localisation left URLs such as
`/_ffc-assets/...`, `/wp-content/...` and `/cookie-policy/` in the HTML and CSS.
They work at https://emc-professional.com/ but 404 on the GitHub Pages preview
(https://freeforcharity.github.io/FFC-EX-emc-professional.com/), where the site
lives one folder down. Page-relative URLs work in both places.

Only URLs whose first path segment exists in public/ (or is one of the
template's policy routes) are rewritten, so dead WordPress endpoints are left
alone. Idempotent: run it again after any re-clone.

Usage: python3 scripts/relativize-root-paths.py [public_dir]
"""
import os
import re
import sys

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'public')
PUBLIC = os.path.abspath(PUBLIC)
ROUTES = {'privacy-policy', 'cookie-policy', 'terms-of-service', 'donation-policy',
          'vulnerability-disclosure-policy', 'security-acknowledgements'}
TOPS = sorted({e for e in os.listdir(PUBLIC) if not e.startswith('.')} | ROUTES, key=len, reverse=True)
TOP_RE = '|'.join(re.escape(t) for t in TOPS)

# "/top..."  '/top...'  (/top...  =/top...  ,/top... (srcset)  ' /top' (srcset after space)
PLAIN = re.compile(r'(?<=["\'(=,\s])/(?!/)(' + TOP_RE + r')(?=[/"\'?#)\s,]|$)')
# JSON-escaped "\/top\/..."
ESCAPED = re.compile(r'(?<=["\'])\\/(' + TOP_RE + r')(?=\\/|["\'])')
# "../../top" that climbs above the site root (httrack wrote these for some pages)
OVERCLIMB = re.compile(r'(?<=["\'(=,\s])((?:\.\./)+)(' + TOP_RE + r')(?=[/"\'?#)\s,]|$)')
# Cloudflare Web Analytics beacon: the live site's Cloudflare injects it; a copy must not carry it.
BEACON = re.compile(r'<script[^>]*static\.cloudflareinsights\.com[^>]*>\s*</script>\s*', re.I)
# href="/" (home)
HOME = re.compile(r'(\shref=)(["\'])/\2')


def rel_prefix(file_dir):
    depth = os.path.relpath(file_dir, PUBLIC).count(os.sep) + (0 if file_dir == PUBLIC else 1)
    return '../' * depth


def fix_html(text, up):
    text = PLAIN.sub(lambda m: up + m.group(1), text)
    esc = up.replace('/', '\\/')
    text = ESCAPED.sub(lambda m: esc + m.group(1), text)
    text = OVERCLIMB.sub(lambda m: (up if len(m.group(1)) > len(up) else m.group(1)) + m.group(2), text)
    text = BEACON.sub('', text)
    text = HOME.sub(lambda m: f'{m.group(1)}{m.group(2)}{up or "./"}{m.group(2)}', text)
    return text


def main():
    changed = 0
    for root, _dirs, files in os.walk(PUBLIC):
        for name in files:
            if not name.endswith(('.html', '.css')):
                continue
            path = os.path.join(root, name)
            with open(path, encoding='utf-8', errors='surrogateescape', newline='') as fh:
                old = fh.read()
            new = fix_html(old, rel_prefix(root))
            if new != old:
                with open(path, 'w', encoding='utf-8', errors='surrogateescape', newline='') as fh:
                    fh.write(new)
                changed += 1
    print(f'relativized {changed} files')


if __name__ == '__main__':
    main()

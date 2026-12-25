#!/usr/bin/env python3
"""Give readable colours to white-on-white text found in the pre-cutover review.

These modules are white text or white outline buttons on a near-white box on
the live site too (found by sampling the rendered pixels behind each white
text element after the site's delayed styles load). Selectors are per page
because Divi numbers modules per page. Idempotent.
"""
import pathlib

FIX = {
    "faqs": [(".et_pb_button_0", 1), (".et_pb_button_1", 1), (".et_pb_heading_3 h1.et_pb_module_header", 0)],
    "guide": [
        (".et_pb_heading_0 h4.et_pb_module_header", 0),
        (".et_pb_heading_1 h1.et_pb_module_header", 0),
        (".et_pb_button_1", 1),
        (".et_pb_heading_11 h2.et_pb_module_header", 0),
    ],
    "resources": [
        (".et_pb_button_0", 1),
        (".et_pb_heading_5 h2.et_pb_module_header", 0),
        (".et_pb_cta_0 h2.et_pb_module_header", 0),
        (".et_pb_cta_0 p", 0),
        (".et_pb_cta_0 a.et_pb_button.et_pb_promo_button", 1),
    ],
    "hello-world": [(".et_pb_button_0_tb_body", 1), (".et_pb_comments_0_tb_body a.comment-reply-link", 1)],
}
TEXT = "#1b2a3a"
BTN = "#16537e"


def css(rules):
    out = []
    for sel, btn in rules:
        s = f"html body #page-container:not(#ffc-none) {sel}"
        if btn:
            out.append(f"{s}{{color:{BTN}!important;border:2px solid {BTN}!important}}")
        else:
            out.append(f"{s}{{color:{TEXT}!important}}")
    return '<style id="ffc-readable-text">' + "".join(out) + "</style>"


for page, rules in FIX.items():
    for f in pathlib.Path("public", page).glob("index*.html"):
        s = f.read_text(encoding="utf-8")
        if 'id="ffc-readable-text"' in s:
            continue
        f.write_text(s.replace("</head>", css(rules) + "</head>", 1), encoding="utf-8")
        print("fixed", f)

#!/usr/bin/env python3
"""Prepare a local-only preview payload from the immutable audited game ZIP."""
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "mobile/assets/games/pizza-shop/Wraggies-Pizza-Shop-V2-integration.zip"
OUTPUT = ROOT / "mobile/pizzaShopPreviewPayload.json"
ZIP_SHA = "5609eb673bacd51afbb514575dd26986416de4b5f24eb1785cccb2da766dd958"
HTML_SHA = "9d251d3d0daf67117f54d32966a1bd3ca9acc7461afdb65736f35c68b545e24c"
CSP = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' data:; img-src data:; font-src data:; media-src data:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'">"""

def main():
    if hashlib.sha256(ARCHIVE.read_bytes()).hexdigest() != ZIP_SHA:
        raise SystemExit("Unexpected game archive fingerprint")
    with zipfile.ZipFile(ARCHIVE) as package:
        if package.testzip() is not None:
            raise SystemExit("Corrupt ZIP")
        raw = package.read("Wraggies-V2.html")
    if hashlib.sha256(raw).hexdigest() != HTML_SHA:
        raise SystemExit("Unexpected HTML fingerprint")
    html = raw.decode("utf-8")
    if html.count("<head>") != 1:
        raise SystemExit("Unexpected game HTML")
    html = html.replace("<head>", "<head>" + CSP, 1)
    # Extend the answer-reading interval by 1.5 seconds; synchronize progress and engine.
    bake_duration = "4.5"
    bake_changes = {
        "s.bake=Math.min(3,s.bake+dt)": f"s.bake=Math.min({bake_duration},s.bake+dt)",
        "if(s.bake>=3)s.phase='cut'": f"if(s.bake>={bake_duration})s.phase='cut'",
        '<progress id="heat" max="3" value="': f'<progress id="heat" max="{bake_duration}" value="',
    }
    for old, new in bake_changes.items():
        if html.count(old) != 1:
            raise SystemExit("Unexpected baking timing anchor: " + old)
        html = html.replace(old, new, 1)
    # Keep the audited ZIP immutable; install the connected overlay in its UI scope.
    anchor = "\nload()\nif(location.hash==="
    if html.count(anchor) != 1:
        raise SystemExit("Unexpected game boot anchor")
    # PS3 (founder-approved): the connected overlay asks the app around the game for each order's
    # question and the stars; the page itself still cannot connect anywhere (connect-src 'none').
    overlay = (ROOT / "scripts/pizza-preview/connected.js").read_text(encoding="utf-8")
    overlay += "\n" + (ROOT / "scripts/pizza-preview/quick-prep.js").read_text(encoding="utf-8")
    styles = (ROOT / "scripts/pizza-preview/math-first.css").read_text(encoding="utf-8")
    if "</script" in overlay.lower() or "</style" in styles.lower():
        raise SystemExit("Unsafe overlay terminator")
    # Replace the original fallback stage and help labels as well as the live UI.
    labels = {
        "Spread the sauce": "Add sauce and cheese",
        "Smeer die sous": "Voeg sous en kaas by",
        "Sprinkle the cheese": "Add sauce and cheese",
        "Strooi die kaas": "Voeg sous en kaas by",
        "Swipe over the pizza or tap Spread to cover all four parts.": "Tap once to add sauce and cheese.",
        "Vee oor die pizza of tik op Smeer om al vier dele te bedek.": "Tik een keer om sous en kaas by te voeg.",
        "Cover the sauce with cheese. Swipe or tap Sprinkle.": "Tap once to add sauce and cheese.",
        "Bedek die sous met kaas. Vee of tik op Strooi.": "Tik een keer om sous en kaas by te voeg.",
    }
    for old, new in labels.items():
        if html.count(old) != 1:
            raise SystemExit("Unexpected base-preparation label: " + old)
        html = html.replace(old, new, 1)
    html = html.replace(anchor, "\n" + overlay + anchor, 1)
    html = html.replace("</head>", "<style>" + styles + "</style></head>", 1)
    if "connect-src 'none'" not in html or "ReactNativeWebView" not in html:
        raise SystemExit("Connected overlay or page lock missing")
    OUTPUT.write_text(json.dumps({"html": html}, ensure_ascii=True), encoding="utf-8")
    print("Verified original HTML and prepared isolated preview payload.")

if __name__ == "__main__":
    main()

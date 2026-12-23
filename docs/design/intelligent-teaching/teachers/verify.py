"""Check all approved static teachers against the five G2 classroom fixtures."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import review

POSES = set("welcoming pointing thinking explaining encouraging celebrating".split())


def check():
    teachers = json.loads((HERE / "manifest.json").read_text())["teachers"]
    roster = subprocess.check_output(
        ["node", "-p", 'JSON.stringify(require("./mobile/previewProfile.cjs").ids)'],
        cwd=review.ROOT, text=True)
    if len(teachers) != 10 or set(teachers) != set(json.loads(roster)):
        raise ValueError("Check the mobile mascot IDs")
    seen = set()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        pages = {}
        for name, view in review.VIEWS.items():
            page = browser.new_page(viewport={k: view[k] for k in ("width", "height")})
            page.set_content(review.render(name, view))
            page.evaluate("document.fonts.ready")
            pages[name] = page
        for teacher, row in teachers.items():
            css = json.loads((HERE / row["layouts"]).read_text())
            if set(css) != set(pages) or len(css) != 5 or set(row["poses"]) != POSES:
                raise ValueError(teacher)
            bounds = {}
            for name, page in pages.items():
                style = page.add_style_tag(content=css[name] or " ")
                bounds[name] = page.evaluate("""() =>
                    ['.hero','.exit','.logo','.bubble','.sound','.slate'].map(q => {
                        const r = document.querySelector(q).getBoundingClientRect()
                        return [r.left, r.top, r.right, r.bottom].map(Math.round)
                    })""")
                style.evaluate("el => el.remove()")
            for pose, path in row["poses"].items():
                file = (HERE / path).resolve()
                with Image.open(file) as im:
                    if file in seen or im.format != "PNG" or im.mode != "RGBA" or im.size != (1254, 1254):
                        raise ValueError(file)
                    seen.add(file)
                    alpha = im.getchannel("A")
                    if alpha.getextrema() != (0, 255):
                        raise ValueError(file)
                    for name, (hero, *controls) in bounds.items():
                        x, y, right, bottom = hero
                        view = review.VIEWS[name]
                        if x < 0 or y < 0 or right > view["width"] or bottom > view["height"]:
                            raise ValueError((teacher, name, hero))
                        mask = alpha.resize((right-x, bottom-y), Image.Resampling.BILINEAR)
                        for a, b, c, d in controls:
                            if mask.crop((a-x, b-y, c-x, d-y)).getextrema()[1] >= 128:
                                raise ValueError((teacher, pose, name, (a,b,c,d)))
            print(teacher, "passed")
        browser.close()
    print(len(seen), "masters,", len(seen) * len(pages), "placements passed")


if __name__ == "__main__":
    check()

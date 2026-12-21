"""Rebuild an offline visual reference from local files. Never writes to the approved set."""
import argparse
import base64
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source"
ROOT = HERE.parents[2]
VIEWS = json.loads((SOURCE / "views.json").read_text())


def render(name, view):
    css = (SOURCE / "base.css").read_text()
    if name != "phone-portrait":
        css += (SOURCE / (name + ".css")).read_text()
    page = (SOURCE / "scene.html").read_text()
    page = page.replace("{{styles}}", css).replace("{{view}}", json.dumps(view))
    for relative in json.loads((SOURCE / "assets.json").read_text()):
        asset = ROOT / relative
        mime = "font/ttf" if asset.suffix == ".ttf" else "image/" + asset.suffix[1:]
        data = base64.b64encode(asset.read_bytes()).decode("ascii")
        page = page.replace("{{" + asset.name + "}}", f"data:{mime};base64,{data}")
    return page


def verify(browser, name, view, page):
    from io import BytesIO
    from PIL import Image, ImageChops

    tab = browser.new_page(viewport=dict(width=view["width"], height=view["height"]),
                           device_scale_factor=view["scale"], has_touch=True)
    tab.route("**/*", lambda req: req.abort())
    tab.set_content(page)
    tab.evaluate("document.fonts.ready")
    tab.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
    tab.mouse.move(0, 0)
    actual = Image.open(BytesIO(tab.screenshot())).convert("RGB")
    original = Image.open(HERE / "approved" / (name + ".png")).convert("RGB")
    assert actual.size == original.size
    delta = ImageChops.difference(original, actual).getbbox()
    assert tab.locator("#copy").inner_text() == "Tap the tens, then the loose blocks."
    assert tab.locator(".number").inner_text() == "46"
    assert tab.locator(".label").all_inner_texts() == ["Groups of ten", "Loose blocks"]
    assert tab.evaluate("""() => {
      const units = [...document.querySelectorAll('[data-unit]')];
      const buttons = [...document.querySelectorAll('.toy')];
      const edge = units[0].querySelector('rect').getBoundingClientRect().width;
      return units.length === 46 && new Set(units.map(el=>el.dataset.unit)).size === 46 &&
        units.every(el => {
          const r = el.querySelector('rect').getBoundingClientRect();
          return Math.abs(r.width-edge)<0.01 && Math.abs(r.height-edge)<0.01;
        }) && buttons.length === 10 && buttons.every((b,i) =>
          b.querySelectorAll('[data-unit]').length === (i<4 ? 10 : 1)) &&
        [...buttons, document.querySelector('.exit'), document.querySelector('.sound')].every(b=>{
          const r = b.getBoundingClientRect();
          return r.width>=44 && r.height>=44 && r.top>=0 && r.left>=0 &&
            r.bottom<=innerHeight && r.right<=innerWidth;
        });
    }""")
    for i, expected in enumerate([10, 20, 30, 40, 41, 42, 43, 44, 45, 46]):
        tab.locator(".toy").nth(i).tap()
        assert tab.locator(".said").inner_text() == str(expected)
    tab.close()
    print(name, "geometry and count passed", "pixel match" if not delta else f"pixel differences {delta}")
    return not delta


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--verify", action="store_true")
    parser.add_argument("--chromium", help="Optional local Chromium executable")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    pages = {name: render(name, view) for name, view in VIEWS.items()}
    for name, page in pages.items():
        (args.output / (name + ".html")).write_text(page)
    if args.verify:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=args.chromium)
            matches = [verify(browser, name, VIEWS[name], page) for name, page in pages.items()]
            browser.close()
            if not all(matches):
                raise SystemExit("Compare rendering environment and source against approved PNGs.")

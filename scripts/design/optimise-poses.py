"""G5.1: optimised copies of the approved G3 teacher poses for the app (handover step 2).

Reads docs/design/intelligent-teaching/teachers/manifest.json and writes one 640 x 640 WebP per
teacher and pose to mobile/assets/mascots/poses/<teacher>/<pose>.webp. Alpha, aspect ratio and
transparent padding are kept (square in, square out, no cropping). The approved masters are
never changed. Maintainer-only: needs Python 3 and Pillow.

    python3 scripts/design/optimise-poses.py
"""

import json
import pathlib
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
TEACHERS = ROOT / "docs/design/intelligent-teaching/teachers"
OUT = ROOT / "mobile/assets/mascots/poses"
SIZE = 640
QUALITY = 80


def main() -> int:
    manifest = json.loads((TEACHERS / "manifest.json").read_text())
    count = 0
    for teacher, entry in manifest["teachers"].items():
        for pose, rel in entry["poses"].items():
            src = (TEACHERS / rel).resolve()
            image = Image.open(src)
            if image.mode != "RGBA" or image.width != image.height:
                raise SystemExit(f"{src}: expected a square RGBA master")
            dest = OUT / teacher / f"{pose}.webp"
            dest.parent.mkdir(parents=True, exist_ok=True)
            small = image.resize((SIZE, SIZE), Image.LANCZOS)
            small.save(dest, "WEBP", quality=QUALITY, method=6, exact=False)
            count += 1
    print(f"wrote {count} poses to {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

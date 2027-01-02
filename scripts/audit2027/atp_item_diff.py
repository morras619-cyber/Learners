#!/usr/bin/env python3
"""Read-only ATP item diff for CRA2027.

Usage (repo root):  python3 -I scripts/audit2027/atp_item_diff.py OLD.pdf NEW.pdf OUT.txt
Needs pdftotext (poppler). Extracts raw text, splits on bullets and line-ends,
normalises case, punctuation and hyphenation, then lists items present in only
one document. Output is evidence for human review, not a decision.
"""
import re
import subprocess
import sys


def text(pdf):
    return subprocess.run(["pdftotext", "-raw", pdf, "-"], capture_output=True, text=True, check=True).stdout


def items(pdf):
    t = re.sub(r"-\n", "", text(pdf))
    t = re.sub(r"\s+", " ", t).replace("•", "\n•")
    out = []
    for x in t.split("\n"):
        x = re.sub(r"[^a-z0-9 ]", "", x.lower()).strip()
        if len(x) > 12:
            out.append(x)
    return out


def main(old, new, out):
    o, n = items(old), items(new)
    so, sn = set(o), set(n)
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(f"OLD {old}: {len(o)} items\nNEW {new}: {len(n)} items\n\n## Only in OLD\n")
        fh.writelines(f"- {x}\n" for x in o if x not in sn)
        fh.write("\n## Only in NEW\n")
        fh.writelines(f"- {x}\n" for x in n if x not in so)


if __name__ == "__main__":
    main(*sys.argv[1:4])

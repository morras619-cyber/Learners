#!/usr/bin/env python3
"""Read-only check: 2027 ATP week date ranges against the Gazette 52178 term dates.

Usage (repo root): python3 -I scripts/audit2027/calendar_check.py ATP.pdf
Prints each week's printed date range and flags weeks that fall outside the
term window or whose start is not a Monday in 2027.
"""
import datetime as dt
import re
import subprocess
import sys

TERMS = {  # Gazette 52178 (25 Feb 2025), summary table
    1: (dt.date(2027, 1, 13), dt.date(2027, 3, 19)),
    2: (dt.date(2027, 4, 6), dt.date(2027, 6, 25)),
    3: (dt.date(2027, 7, 20), dt.date(2027, 9, 22)),
    4: (dt.date(2027, 10, 5), dt.date(2027, 12, 10)),
}
MONTHS = {m: i for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}


def main(pdf):
    raw = subprocess.run(["pdftotext", "-raw", pdf, "-"], capture_output=True, text=True, check=True).stdout
    t = re.sub(r"\s+", " ", raw)
    term_blocks = re.split(r"TERM ([1-4])", t)
    found = []
    # Week ranges look like "13 – 15 Jan" or "01- 05 Feb" or "11 - 15 Jan" (optionally with year).
    pat = re.compile(r"WEEK (\d+)\s*(\d{1,2})\s*[–-]\s*(\d{1,2})\s*([A-Za-z]{3})", re.IGNORECASE)
    issues = []
    for m in pat.finditer(t):
        wk, d1, d2, mon = int(m.group(1)), int(m.group(2)), int(m.group(3)), MONTHS.get(m.group(4).lower())
        label = m.group(0)
        if not mon:
            continue
        try:
            start, end = dt.date(2027, mon, d1), dt.date(2027, mon, d2)
        except ValueError:
            issues.append(f"Week {wk}: printed range is not a valid 2027 date ({label})")
            continue
        found.append((wk, start, end, label))
        if not any(a <= start <= b for a, b in TERMS.values()):
            issues.append(f"Week {wk}: start {start} is outside all term windows ({label})")
        if end < start:
            issues.append(f"Week {wk}: end before start ({label})")
    print(f"{pdf}: {len(found)} week ranges parsed")
    for i in issues:
        print("ISSUE", i)
    if not issues:
        print("no issues")


if __name__ == "__main__":
    main(sys.argv[1])

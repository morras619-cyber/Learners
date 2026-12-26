"""Read-only check for #19. Run from anywhere in the repository."""
import argparse
import csv
import hashlib
from collections import Counter
from pathlib import Path
from subprocess import check_output

SOURCE = "545971097b0bc5a839e27ff04c31b8cc3cfb7828"
CANDIDATE = "40ac96cbdd723d4acf5e978436b355de9c16fa87"
BASE = "169afaf6e14432e8e0173e99a35e2a3a3d037d01"
ROOT = "docs/design/intelligent-teaching/"


def git(*args):
    return check_output(["git", *args])


def tree(ref):
    files = {}
    for record in git("ls-tree", "--full-tree", "-rz", ref).split(b"\0"):
        if record:
            meta, path = record.split(b"\t", 1)
            files[path.decode()] = meta.split()[2].decode()
    return files


def classify(files, path, blob):
    if path in files:
        return ("same" if files[path] == blob else "conflict"), path
    matches = sorted(p for p, key in files.items() if key == blob)
    return ("reuse", "|".join(matches)) if matches else ("missing", "")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target", help="Require full asset coverage on this Git revision")
    args = parser.parse_args()
    with Path(__file__).with_name("inventory.tsv").open(encoding="utf8") as stream:
        entries = list(csv.DictReader(stream, delimiter="\t"))
    if len(entries) != 214 or len({r["source"] for r in entries}) != 214:
        raise SystemExit("Incomplete or duplicate inventory")
    if args.target:
        # No historical branches needed after consolidation.
        files = tree(git("rev-parse", "--verify", "--end-of-options",
                         args.target + "^{commit}").decode().strip())
    else:
        files, source, base = tree(CANDIDATE), tree(SOURCE), tree(BASE)
        paths = {p for p in source if p.startswith((ROOT + "A1.", ROOT + "G4.1/"))}
        if paths != {r["source"] for r in entries} or len(paths) != len(entries):
            raise SystemExit("Source coverage mismatch")
    counts = Counter()
    problems = []
    for row in entries:
        path, blob = row["source"], row["git_blob"]
        state, matches = classify(files, path, blob)
        counts[state] += 1
        if args.target:
            if state in ("missing", "conflict"):
                problems.append(f"{state} {path}")
                continue
        elif (source[path] != blob or path in base or row["integration"] != "absent"
              or (state, matches) != (row["candidate"], row["candidate_matches"])):
            problems.append(f"Snapshot mismatch {path}")
        raw = git("cat-file", "blob", blob)
        if len(raw) != int(row["bytes"]) or hashlib.sha256(raw).hexdigest() != row["sha256"]:
            problems.append(f"Fingerprint mismatch {path}")
    print(len(entries), "paths", dict(counts))
    if problems:
        raise SystemExit("\n".join(problems))


if __name__ == "__main__":
    main()

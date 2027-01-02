#!/usr/bin/env python3
"""Read-only reconciliation of question files: origin/integration vs origin/learners-mobile-development.

Usage (repo root, after git fetch): python3 -I scripts/audit2027/mobile_reconcile.py
Reads git objects only (git show / git ls-tree). Prints, per question file, IDs present
on one side only and IDs whose content differs. Writes nothing.
"""
import json
import subprocess

A, B = "origin/integration", "origin/learners-mobile-development"


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def files(ref):
    return [p for p in git("ls-tree", "-r", "--name-only", ref, "data/questions").splitlines() if p.endswith(".json")]


def records(ref, path):
    try:
        data = json.loads(git("show", f"{ref}:{path}"))
    except (subprocess.CalledProcessError, ValueError):
        return None
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    return {q["id"]: q for q in qs if isinstance(q, dict) and "id" in q} if isinstance(qs, list) else None


def main():
    fa, fb = set(files(A)), set(files(B))
    print(f"files only in {A}: {sorted(fa - fb)}")
    print(f"files only in {B}: {sorted(fb - fa)}")
    for p in sorted(fa & fb):
        ra, rb = records(A, p), records(B, p)
        if ra is None or rb is None:
            if ra != rb:
                print(f"{p}: not comparable as question lists")
            continue
        only_a = sorted(set(ra) - set(rb))
        only_b = sorted(set(rb) - set(ra))
        changed = sorted(k for k in set(ra) & set(rb) if ra[k] != rb[k])
        if only_a or only_b or changed:
            print(f"{p}: only_integration={len(only_a)} only_mobile={len(only_b)} changed_same_id={len(changed)}")
            for k in only_b[:20]:
                print(f"  only_mobile {k}")
            for k in only_a[:20]:
                print(f"  only_integration {k}")
    print("marking-lock.json only in integration:", "data/questions/marking-lock.json" in fa and "data/questions/marking-lock.json" not in fb)


if __name__ == "__main__":
    main()

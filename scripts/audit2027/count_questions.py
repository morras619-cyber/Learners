#!/usr/bin/env python3
"""Read-only CRA2027 question counter (individual records, not templates).

Usage (repo root): python3 -I scripts/audit2027/count_questions.py OUT.json
Counts every question record in data/questions/**/*.json whose objective code
falls in an affected set (see AFFECTED below), and every Maths template in
data/curriculum/grade{6,7}_maths_question_templates.json. Maths templates are
generators: one template can yield many instances, so instances are NOT
enumerated here and are reported as 'template'. Writes JSON only.
"""
import glob
import json
import os
import sys
from collections import Counter

# Objective-code prefixes affected by the 2027 ATP / circular changes.
# Basis: 03-topic-reconciliation.csv. Prefix match on the objective code.
AFFECTED = {
    "maths6": {
        "G6-T2-02": "Number sentences moved Term 2 -> Term 1",
        "G6-T4-02": "Time moved Term 4 -> Term 2",
        "G6-T3-04": "Symmetry/transformations: composite shapes and tessellations absent",
        "G6-T4-05": "Use all four operations: absent from 2027 Term 4 ATP (removal from ATP only)",
    },
    "maths7": {
        "G7-T2-05": "Functions and relationships: algebra added before it in Term 2",
        "G7-T4-03": "Data handling: probability added in same term",
    },
    "ss_heritage_g5": {"SSH-G5-T4": "Gr5 History Term 4 heritage (skills line on public remembrance removed)",
                       "SSG-G5-T4": "Gr5 Geography Term 4 (assessment timing and calendar only)"},
    "ss_cape_g7": {"SSH-G7-T3": "Gr7 History Term 3 Cape farming detail reduced (sorghum/millet/rainfall rationale absent)"},
    "ss_calendar_g6": {"SSH-G6": "Gr6 SS History: calendar and assessment administration only",
                       "SSG-G6": "Gr6 SS Geography: calendar and assessment administration only"},
}


def count_questions(root):
    counts = {}
    for p in glob.glob(os.path.join(root, "data", "questions", "**", "*.json"), recursive=True):
        rel = os.path.relpath(p, root)
        if os.path.basename(p) == "marking-lock.json":
            continue
        try:
            data = json.load(open(p, encoding="utf-8"))
        except (OSError, ValueError):
            continue
        qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
        if not isinstance(qs, list):
            continue
        c = Counter(q.get("objective", "") for q in qs if isinstance(q, dict))
        counts[rel] = c
    return counts


def main(out_path):
    root = os.getcwd()
    per_file = count_questions(root)
    result = {"method": "individual question records in data/questions (prefix match on objective code); maths templates counted separately",
              "baseline_commit": os.popen("git rev-parse --short HEAD").read().strip(),
              "groups": {}}
    for group, prefixes in AFFECTED.items():
        rows = {}
        for prefix, why in prefixes.items():
            total = 0
            objectives = set()
            for rel, c in per_file.items():
                for obj, n in c.items():
                    if obj.startswith(prefix + "-") or obj == prefix:
                        total += n
                        objectives.add(obj)
            rows[prefix] = {"reason": why, "question_records": total, "objectives": len(objectives)}
        result["groups"][group] = rows
    for grade in ("6", "7"):
        tpl = os.path.join(root, "data", "curriculum", f"grade{grade}_maths_question_templates.json")
        data = json.load(open(tpl, encoding="utf-8"))
        result["groups"][f"maths{grade}_templates_all"] = {"template_items": len(data["questions"]),
                                                           "note": "generators; instances not enumerated"}
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


if __name__ == "__main__":
    main(sys.argv[1])

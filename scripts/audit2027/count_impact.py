#!/usr/bin/env python3
"""Read-only CRA2027 impact counter.

Reads the Grade 6 and Grade 7 Maths topic maps and question-template files in
data/curriculum, and counts how many question templates link to each objective
that the 2027 ATPs change. Writes nothing except the JSON path given as argument.

Run from the repository root:
    python3 -I scripts/audit2027/count_impact.py reports/2027-curriculum-reconciliation/04-question-impact.json
Requires openpyxl.
"""
import collections
import json
import sys

import openpyxl

# Objective codes the 2027 ATPs change (see 03-topic-reconciliation.csv for evidence).
WATCHED = {
    "6": {
        "G6-T1-05": "Whole numbers division (2027 Term 1 keeps Division; listed for hours/weeks check)",
        "G6-T2-02": "Number sentences (moved Term 2 -> Term 1 in 2027)",
        "G6-T3-04": "Symmetry / transformations (composite shapes and tessellations absent in 2027)",
        "G6-T4-02": "Time (moved Term 4 -> Term 2 in 2027)",
        "G6-T4-05": "Use all four basic operations (absent from 2027 Term 4 ATP)",
    },
    "7": {
        "G7-T2-05": "Functions and relationships (2027 Term 2 adds Algebraic expressions before it)",
        "G7-T4-03": "Data handling (2027 Term 4 adds Probability; data content otherwise unchanged in heading)",
    },
}


def load_objectives(grade):
    wb = openpyxl.load_workbook(f"data/curriculum/grade{grade}_maths_2023-24_atp_topic_map.xlsx", read_only=True)
    rows = list(wb["Objectives"].iter_rows(values_only=True))[1:]
    return [r[0] for r in rows if r and r[0]]


def main(out_path):
    result = {"method": "count of question templates per objective code, from data/curriculum/grade{6,7}_maths_question_templates.json",
              "baseline": "2023/24 topic maps in repo (Maths 2026 ATP not used for Gr 6/7)",
              "grades": {}}
    for grade, topics in WATCHED.items():
        templates = json.load(open(f"data/curriculum/grade{grade}_maths_question_templates.json", encoding="utf-8"))
        counts = collections.Counter(q["objectiveCode"] for q in templates["questions"])
        objective_codes = load_objectives(grade)
        per_topic = {}
        for topic_code, label in topics.items():
            codes = [c for c in objective_codes if c.startswith(topic_code + "-")]
            per_topic[topic_code] = {
                "label": label,
                "objectives": len(codes),
                "templates": sum(counts.get(c, 0) for c in codes),
                "objectives_with_zero_templates": [c for c in codes if counts.get(c, 0) == 0],
            }
        result["grades"][grade] = {
            "question_templates_total": len(templates["questions"]),
            "objective_codes_in_topic_map": len(objective_codes),
            "watched_topics": per_topic,
        }
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


if __name__ == "__main__":
    main(sys.argv[1])

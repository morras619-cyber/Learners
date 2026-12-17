#!/usr/bin/env bash
# CRA2027 read-only validation. Run from the repository root:  bash scripts/audit2027/run_all.sh
# Reads only; writes only under reports/2027-curriculum-reconciliation/.
set -euo pipefail
R=reports/2027-curriculum-reconciliation
S=docs/sources
mkdir -p "$R/diffs"
python3 -I scripts/audit2027/count_impact.py "$R/04-question-impact.json"
python3 -I scripts/audit2027/count_questions.py "$R/04b-question-records.json"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Mathematics_Grade_6.pdf" "$S/2027/2027_ATP_Mathematics_Grade_6.pdf" "$R/diffs/maths6_2023-24_vs_2027.txt"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Mathematics_Grade_7.pdf" "$S/2027/2027_ATP_Mathematics_Grade_7.pdf" "$R/diffs/maths7_2023-24_vs_2027.txt"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Social_Sciences_Grade_4.pdf" "$S/2027/2027_ATP_Social_Sciences_Grade_4.pdf" "$R/diffs/ss4_2023-24_vs_2027.txt"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Social_Sciences_Grade_5.pdf" "$S/2027/2027_ATP_Social_Sciences_Grade_5.pdf" "$R/diffs/ss5_2023-24_vs_2027.txt"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Social_Sciences_Grade_6.pdf" "$S/2027/2027_ATP_Social_Sciences_Grade_6.pdf" "$R/diffs/ss6_2023-24_vs_2027.txt"
python3 -I scripts/audit2027/atp_item_diff.py "$S/2023-24_ATP_Social_Sciences_Grade_7.pdf" "$S/2027/2027_ATP_Social_Sciences_Grade_7.pdf" "$R/diffs/ss7_2023-24_vs_2027.txt"
for g in 4 5 6 7; do python3 -I scripts/audit2027/calendar_check.py "$S/2027/2027_ATP_Social_Sciences_Grade_$g.pdf"; done
python3 -I scripts/audit2027/mobile_reconcile.py > "$R/diffs/mobile_vs_integration_questions.txt"
echo "CRA2027 read-only checks complete"

#!/usr/bin/env bash
# CRA6 fraction pilot: would the database accept the proposed rows? Local PostgreSQL only.
# Runs everything inside ONE transaction that is always rolled back, so even the throwaway
# database is left as it was. Needs a local database built by this checkout (release-candidate
# migrations and seed), for example the one run-a2-rehearsal.sh keeps with KEEP_DB=1.
#
#   PGPORT=55434 docs/specs/cra5e3/run-cra6-pilot-insert.sh learners_a2_rehearsal_test
set -uo pipefail
DB="${1:?local database name}"
export PGHOST=localhost PGPORT="${PGPORT:-5432}" PGUSER="${PGUSER:-postgres}"
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
SQL="$(mktemp)"; trap 'rm -f "$SQL"' EXIT

python3 -I - data/curriculum/learning-skills/fractions-pilot.json > "$SQL" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
lit = lambda s: "'" + s.replace("'", "''") + "'"
out = ["\\set ON_ERROR_STOP 1", "BEGIN;",
       "SELECT id AS v FROM curriculum.curriculum_versions WHERE name = %s \\gset" % lit(d["curriculumVersion"])]
for s in d["skills"]:
    out.append('INSERT INTO curriculum.learning_skills ("skillKey","subjectCode",title,description,status) '
               "VALUES (%s,%s,%s,%s,'proposed');" % tuple(lit(s[k]) for k in ("skillKey", "subjectCode", "title", "description")))
for l in d["links"]:
    if l["sourceKind"] == "diagnostic_skill":
        src = ("\"diagnosticSkillId\"", "(SELECT id FROM curriculum.diagnostic_skills WHERE code = %s AND \"curriculumVersionId\" = :'v')" % lit(l["diagnosticCode"]))
    else:
        src = ("\"objectiveId\"", "(SELECT id FROM curriculum.objectives WHERE code = %s AND \"curriculumVersionId\" = :'v')" % lit(l["objectiveCode"]))
    out.append('INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId","sourceKind",%s,"curriculumVersionId",relation,verification) '
               "VALUES ((SELECT id FROM curriculum.learning_skills WHERE \"skillKey\" = %s), %s, %s, :'v', %s, 'proposed');"
               % (src[0], lit(l["skillKey"]), lit(l["sourceKind"]), src[1], lit(l["relation"])))
out += [
  "SELECT 'skills inserted: ' || count(*) FROM curriculum.learning_skills WHERE \"skillKey\" LIKE 'maths.fractions.%';",
  "SELECT 'links inserted: ' || count(*) || ', with a missing source: ' || count(*) FILTER (WHERE \"objectiveId\" IS NULL AND \"diagnosticSkillId\" IS NULL) FROM curriculum.learning_skill_equivalences;",
  "SELECT 'still proposed: ' || bool_and(status = 'proposed') FROM curriculum.learning_skills;",
  "SELECT 'active curriculum versions: ' || count(*) FROM curriculum.curriculum_versions WHERE \"isActive\";",
  # Negative checks, each in a savepoint so the transaction carries on.
  "\\set ON_ERROR_STOP 0",
  "SAVEPOINT a; INSERT INTO curriculum.learning_skills (\"skillKey\",\"subjectCode\",title,description) VALUES ('maths.fractions.grade6','MATH','x digit','x'); ROLLBACK TO a;",
  "SAVEPOINT b; INSERT INTO curriculum.learning_skill_equivalences (\"learningSkillId\",\"sourceKind\",\"objectiveId\",\"curriculumVersionId\",relation) "
  "SELECT (SELECT id FROM curriculum.learning_skills WHERE \"skillKey\"='maths.fractions.compare_and_order'), 'objective', o.id, o.\"curriculumVersionId\", 'overlaps' "
  "FROM curriculum.objectives o JOIN curriculum.topics t ON t.id = o.\"topicId\" JOIN curriculum.subjects s ON s.id = t.\"subjectId\" "
  "WHERE o.\"curriculumVersionId\" = :'v' AND s.code <> 'MATH' LIMIT 1; ROLLBACK TO b;",
  "SAVEPOINT c; UPDATE curriculum.learning_skill_equivalences SET verification = 'verified' WHERE id = (SELECT min(id::text)::uuid FROM curriculum.learning_skill_equivalences); ROLLBACK TO c;",
  "ROLLBACK;",
  "SELECT 'after rollback, learning skills: ' || count(*) FROM curriculum.learning_skills;",
]
print("\n".join(out))
PY

echo "== CRA6 pilot insert check on $(psql -XAt -d "$DB" -c 'show server_version'), database $DB (rolled back)"
psql -X -d "$DB" -f "$SQL" 2>&1 | grep -E "inserted|proposed|active|ERROR|rollback|ROLLBACK" | sed 's/^ *//'

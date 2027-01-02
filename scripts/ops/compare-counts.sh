#!/usr/bin/env bash
# After a restore: compare the number of rows in every table of two databases.
#
#   scripts/ops/compare-counts.sh <source-database-url> <restored-database-url>
#
# Prints one line per table and exits with an error if any count differs. Only counts are
# read, never the data itself.
set -euo pipefail

src="${1:?source database url}"
dst="${2:?restored database url}"
src="${src%%\?*}"
dst="${dst%%\?*}"

counts() {
  local url="$1"
  local tables
  tables="$(psql "$url" -XAtc "SELECT quote_ident(table_schema) || '.' || quote_ident(table_name)
    FROM information_schema.tables
    WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY 1")"
  for t in $tables; do
    printf '%s %s\n' "$t" "$(psql "$url" -XAtc "SELECT count(*) FROM $t")"
  done
}

a="$(counts "$src")"
b="$(counts "$dst")"
if [[ "$a" == "$b" ]]; then
  echo "$a"
  echo "All $(wc -l <<<"$a") tables have the same number of rows."
else
  diff <(echo "$a") <(echo "$b") || true
  echo "Row counts differ (lines marked < are the source, > the restored copy)." >&2
  exit 1
fi

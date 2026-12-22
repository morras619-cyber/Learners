#!/usr/bin/env bash
# Restore a backup made by backup.sh into a NEW, EMPTY database (docs/operations.md).
#
#   scripts/ops/restore.sh <backup-file.sql.gz> <target-database-url>
#
# Refuses if the target database already has any tables: a restore never overwrites data.
# Create the target first, e.g. `createdb learners_restore_check`. The whole restore runs in one
# transaction: if any statement fails, nothing is left behind.
set -euo pipefail

file="${1:-}"
url="${2:-}"
if [[ -z "$file" || -z "$url" ]]; then
  echo "Usage: $0 <backup-file.sql.gz> <target-database-url>" >&2
  exit 2
fi
if [[ ! -f "$file" ]]; then
  echo "No such backup file: $file" >&2
  exit 1
fi
url="${url%%\?*}"
host="$(sed -E 's|^[a-z]+://([^@/]*@)?([^:/?]+).*|\2|' <<<"$url")"
if [[ "$host" != "localhost" && "$host" != "127.0.0.1" && "${ALLOW_REMOTE_DATABASE:-}" != "yes" ]]; then
  echo "Refusing: $host is not this computer. Set ALLOW_REMOTE_DATABASE=yes only with founder approval." >&2
  exit 1
fi

gzip -t "$file" # the file is complete and not damaged

tables="$(psql "$url" -XAtc "SELECT count(*) FROM information_schema.tables
  WHERE table_schema NOT IN ('pg_catalog', 'information_schema')")"
if [[ "$tables" != "0" ]]; then
  echo "Refusing: the target database is not empty ($tables tables). Restore only into a new database." >&2
  exit 1
fi

gunzip -c "$file" | psql "$url" -X -q -v ON_ERROR_STOP=1 --single-transaction >/dev/null
echo "Restored $file"

#!/usr/bin/env bash
# Back up one PostgreSQL database to a timestamped, gzipped SQL file (docs/operations.md).
#
#   scripts/ops/backup.sh <database-url> [output-folder]     (default folder: backups/)
#
# The file holds personal data (parents' emails, children's practice): keep it only on an
# encrypted disk in South Africa, never in git (backups/ is ignored) and never in a chat.
# Only a database on this computer is accepted unless ALLOW_REMOTE_DATABASE=yes is set, so a
# hosted database is never copied to a laptop by mistake.
set -euo pipefail

url="${1:-}"
out_dir="${2:-backups}"
if [[ -z "$url" ]]; then
  echo "Usage: $0 <database-url> [output-folder]" >&2
  exit 2
fi

# libpq does not understand Prisma's extra settings (?schema=...); drop the query part.
url="${url%%\?*}"
host="$(sed -E 's|^[a-z]+://([^@/]*@)?([^:/?]+).*|\2|' <<<"$url")"
db_name="$(sed -E 's|.*/([^/?]+)$|\1|' <<<"$url")"
if [[ "$host" != "localhost" && "$host" != "127.0.0.1" && "${ALLOW_REMOTE_DATABASE:-}" != "yes" ]]; then
  echo "Refusing: $host is not this computer. Set ALLOW_REMOTE_DATABASE=yes only with founder approval." >&2
  exit 1
fi

mkdir -p "$out_dir"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
file="$out_dir/${db_name}-${stamp}.sql.gz"
umask 077 # only this user can read the file

# Plain SQL, without owners or permissions, so it restores into any new empty database.
pg_dump --dbname="$url" --no-owner --no-privileges --quote-all-identifiers | gzip -9 >"$file.partial"
mv "$file.partial" "$file"
echo "Backup written: $file ($(du -h "$file" | cut -f1))"

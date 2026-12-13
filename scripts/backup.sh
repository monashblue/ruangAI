#!/usr/bin/env bash
# Cadangan logis format custom + pembersihan berkas lama.
# Pakai: DATABASE_URL=... [RETENTION_DAYS=14] [RCLONE_REMOTE=r2:bucket/backups] scripts/backup.sh [folder]
# RCLONE_REMOTE belum diuji terhadap R2 sungguhan (rclone belum terpasang di lingkungan pengembangan).
set -euo pipefail
dir="${1:-backups}"; mkdir -p "$dir"
out="$dir/ruangai-$(date -u +%Y%m%dT%H%M%SZ).dump"
pg_dump --format=custom --no-owner --dbname="$DATABASE_URL" --file="$out"
find "$dir" -name 'ruangai-*.dump' -mtime +"${RETENTION_DAYS:-14}" -delete
[ -n "${RCLONE_REMOTE:-}" ] && rclone copy "$out" "$RCLONE_REMOTE"
echo "$out"

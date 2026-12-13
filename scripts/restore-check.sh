#!/usr/bin/env bash
# Memulihkan dump ke database sementara dan membandingkan jumlah baris tabel kunci dengan sumbernya.
# Pakai: DATABASE_URL=sumber ADMIN_URL=koneksi-ke-postgres scripts/restore-check.sh dump
set -euo pipefail
dump="$1"; tmp="ruangai_restore_$$"
psql "$ADMIN_URL" -qc "CREATE DATABASE $tmp"
trap 'psql "$ADMIN_URL" -qc "DROP DATABASE IF EXISTS $tmp"' EXIT
restore_url="${ADMIN_URL%/*}/$tmp"
pg_restore --no-owner --dbname="$restore_url" "$dump"
q="SELECT 'users',count(*) FROM users UNION ALL SELECT 'prompts',count(*) FROM prompts UNION ALL SELECT 'ai_tools',count(*) FROM ai_tools UNION ALL SELECT 'audit_log',count(*) FROM audit_log UNION ALL SELECT 'slug_redirects',count(*) FROM slug_redirects UNION ALL SELECT 'search_index',count(*) FROM search_index ORDER BY 1"
diff <(psql "$DATABASE_URL" -Atc "$q") <(psql "$restore_url" -Atc "$q") && echo "PULIH: jumlah baris sama" && psql "$restore_url" -Atc "$q"

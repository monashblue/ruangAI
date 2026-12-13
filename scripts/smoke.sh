#!/usr/bin/env bash
# Pemeriksaan dasar sebuah lingkungan yang sedang berjalan. Pakai: scripts/smoke.sh https://staging.contoh.test [staging|production]
set -uo pipefail
url="${1%/}"; mode="${2:-staging}"; fail=0
ok(){ printf 'LULUS  %s\n' "$1"; }; bad(){ printf 'GAGAL  %s\n' "$1"; fail=1; }
chk(){ if eval "$2"; then ok "$1"; else bad "$1"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$url$1"; }
hdr(){ curl -sI "$url$1"; }
chk "/api/health menjawab 200 (aplikasi dan database hidup)" '[ "$(code /api/health)" = 200 ]'
chk "/admin dapat dijangkau (200 atau 30x ke login)" 'case "$(code /admin)" in 200|301|302|303|307|308) true;; *) false;; esac'
chk "/ads.txt 404 selama ID penerbit kosong" '[ "$(code /ads.txt)" = 404 ]'
chk "Content-Security-Policy terpasang di beranda" 'hdr / | grep -qi "^content-security-policy:"'
chk "X-Content-Type-Options: nosniff" 'hdr / | grep -qi "^x-content-type-options: nosniff"'
chk "tanpa header X-Powered-By" '! hdr / | grep -qi "^x-powered-by"'
chk "API audit-log tertutup untuk publik" 'case "$(code /api/audit-log)" in 401|403) true;; *) false;; esac'
if [ "$mode" = production ]; then
  chk "HSTS aktif" 'hdr / | grep -qi "^strict-transport-security:"'
  chk "robots.txt mengarah ke sitemap" 'curl -s "$url/robots.txt" | grep -qi "^sitemap:"'
else
  chk "X-Robots-Tag noindex" 'hdr / | grep -qi "^x-robots-tag: noindex"'
  chk "robots.txt melarang semua" 'curl -s "$url/robots.txt" | grep -q "Disallow: /$"'
fi
exit $fail

# RuangAI (kode aplikasi)

Next.js 16 + Payload 3 + PostgreSQL. Dokumentasi produk ada di folder dokumentasi terpisah.

## Menjalankan lokal

```bash
cp .env.example .env            # isi PAYLOAD_SECRET: openssl rand -hex 32
createdb ruangai_dev            # ekstensi unaccent dan pg_trgm dibuat oleh migrasi
npm ci
npm run migrate
npm run dev                     # http://localhost:3000, admin di /admin (akun pertama otomatis admin)
```

## Tes

```bash
createdb ruangai_test
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/ruangai_test npm test
npm run typecheck && npm run lint
```

`npm test` menjalankan `migrate:fresh` dan menolak database yang namanya tidak berakhiran `_test`.

## Cadangan dan pemulihan

```bash
DATABASE_URL=... scripts/backup.sh backups
DATABASE_URL=... ADMIN_URL=postgres://.../postgres scripts/restore-check.sh backups/<berkas>.dump
```

## Lingkungan

`APP_ENV` = `development` | `staging` | `production`. Selain production, situs mengirim `X-Robots-Tag: noindex` dan `robots.txt` melarang semua. Skema database hanya berubah lewat migrasi (`push: false`).

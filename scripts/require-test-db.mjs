// Dipanggil sebelum `migrate:fresh` (menghapus seluruh tabel): menolak database yang namanya tidak berakhiran _test,
// lalu memastikan role anon/authenticated ada (seperti di Supabase). Hak tabelnya disiapkan oleh tests/rls.test.ts.
import pg from 'pg'

const url = process.env.TEST_DATABASE_URL
if (!url || !/\/[^/]*_test$/.test(url)) {
  console.error('Set TEST_DATABASE_URL ke database khusus tes (nama berakhiran _test).')
  process.exit(1)
}
const c = new pg.Client({ connectionString: url })
await c.connect()
await c.query(`DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
END $$;
`)
await c.end()

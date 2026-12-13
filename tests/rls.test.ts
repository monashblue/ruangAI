import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'
import type { Pool } from 'pg'
import { beforeAll, describe, expect, it } from 'vitest'
import { up as lockPublicApi } from '../src/migrations/20261213_000000_lock_public_api'

let payload: Awaited<ReturnType<typeof getPayload>>
let pool: Pool

const asRole = async (role: string, fn: (q: Pool['query']) => Promise<void>) => {
  const c = await pool.connect()
  try {
    await c.query(`SET ROLE ${role}`)
    await fn(c.query.bind(c) as Pool['query'])
  } finally {
    await c.query('RESET ROLE')
    c.release()
  }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  pool = (payload.db as unknown as { pool: Pool }).pool
  // Keadaan bawaan Supabase: kedua role boleh memakai schema dan tabel; RLS belum menyala.
  await pool.query('GRANT USAGE ON SCHEMA public TO anon, authenticated')
  await pool.query('GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated')
  await pool.query(`DO $$ DECLARE t record; BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP
      EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t.tablename); END LOOP; END $$`)
  await pool.query("INSERT INTO tags (name, slug) VALUES ('probe', 'probe') ON CONFLICT DO NOTHING")
})

describe.each(['anon', 'authenticated'])('role %s', (role) => {
  it('sebelum dikunci: tabel terbaca (bukti tes ini tidak kosong)', async () => {
    await asRole(role, async (q) => {
      expect((await q("SELECT count(*)::int AS n FROM tags WHERE slug = 'probe'")).rows[0].n).toBe(1)
    })
  })
})

describe('setelah migrasi pengunci', () => {
  beforeAll(async () => {
    await lockPublicApi({ db: payload.db.drizzle, payload, req: {} as never } as never)
  })
  it('setiap tabel di schema public memakai RLS', async () => {
    const { rows } = await pool.query(
      "SELECT tablename FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity",
    )
    expect(rows.map((r) => r.tablename)).toEqual([])
  })
  it.each(['anon', 'authenticated'])(
    '%s ditolak membaca pengguna dan indeks pencarian, dan menulis',
    async (role) => {
      await asRole(role, async (q) => {
        await expect(q('SELECT email, hash FROM users')).rejects.toThrow(/permission denied for table users/)
        await expect(q('SELECT * FROM search_index')).rejects.toThrow(
          /permission denied for table search_index/,
        )
        await expect(q("INSERT INTO tags (name, slug) VALUES ('x','x')")).rejects.toThrow(/permission denied/)
      })
    },
  )
  it('koneksi aplikasi tetap bisa membaca dan menulis', async () => {
    expect((await pool.query("SELECT count(*)::int AS n FROM tags WHERE slug = 'probe'")).rows[0].n).toBe(1)
    await pool.query("INSERT INTO tags (name, slug) VALUES ('probe2', 'probe2') ON CONFLICT DO NOTHING")
    await pool.query("DELETE FROM tags WHERE slug IN ('probe','probe2')")
  })
})

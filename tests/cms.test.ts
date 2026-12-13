import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { search } from '../src/lib/search'

let payload: Payload
let admin: any
let editor: any
let cat: any
const pw = 'Sandi-uji-12345'

const prompt = (o: object = {}) => ({
  title: 'Ringkas bacaan',
  slug: 'ringkas-bacaan',
  excerpt: 'Meringkas teks panjang menjadi poin utama.',
  category: cat.id,
  prompt_body: 'Ringkas {{topik}} dalam {{jumlah}} poin.',
  variables: [
    { key: 'topik', label: 'Topik', type: 'text' },
    { key: 'jumlah', label: 'Jumlah', type: 'text' },
  ],
  ...o,
})
const as = (user: any) => ({ user, overrideAccess: false as const })
const mk = (user: any, data: object, collection: 'prompts' | 'ai-tools' = 'prompts') =>
  payload.create({ collection, data: data as any, ...as(user) })
const move = (user: any, id: number, status: string, collection: 'prompts' | 'ai-tools' = 'prompts') =>
  payload.update({ collection, id, data: { status } as any, ...as(user) })

beforeAll(async () => {
  payload = await getPayload({ config })
  admin = await payload.create({
    collection: 'users',
    data: { email: 'admin@uji.test', password: pw, name: 'Admin', role: 'editor' },
    overrideAccess: false,
  })
  editor = await payload.create({
    collection: 'users',
    data: { email: 'editor@uji.test', password: pw, name: 'Editor', role: 'editor' },
    ...as(admin),
  })
  cat = await payload.create({
    collection: 'categories',
    data: { name: 'Pendidikan tinggi', slug: 'pendidikan-tinggi', module: 'prompt-library' },
    ...as(admin),
  })
})

describe('akun', () => {
  it('akun pertama otomatis admin, meski meminta editor', () => expect(admin.role).toBe('admin'))
  it('setelah itu pembuatan akun tanpa login ditolak', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'x@uji.test', password: pw, name: 'X', role: 'editor' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
  it('editor tidak bisa menaikkan perannya sendiri', async () => {
    const u = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' },
      ...as(editor),
    })
    expect(u.role).toBe('editor')
  })
  it('akun terkunci setelah 5 kali salah sandi', async () => {
    for (let i = 0; i < 5; i++)
      await payload
        .login({ collection: 'users', data: { email: 'editor@uji.test', password: 'salah' } })
        .catch(() => {})
    await expect(
      payload.login({ collection: 'users', data: { email: 'editor@uji.test', password: pw } }),
    ).rejects.toThrow(/locked|terkunci/i)
  })
})

describe('alur status dan RBAC', () => {
  let doc: any
  it('konten baru selalu draft, meski diminta published', async () => {
    doc = await mk(editor, prompt({ status: 'published' }))
    expect(doc.status).toBe('draft')
    expect(doc.author).toBeTruthy()
  })
  it('editor bisa draft -> review', async () =>
    expect((await move(editor, doc.id, 'review')).status).toBe('review'))
  it('editor tidak bisa menerbitkan', async () => {
    await expect(move(editor, doc.id, 'published')).rejects.toThrow(/admin/)
  })
  it('lompat draft -> published ditolak, bahkan untuk admin', async () => {
    const d = await mk(admin, prompt({ slug: 'lompat', title: 'Lompat' }))
    await expect(move(admin, d.id, 'published')).rejects.toThrow(/tidak bisa langsung/)
  })
  it('publik belum melihat konten review', async () => {
    const r = await payload.find({ collection: 'prompts', overrideAccess: false })
    expect(r.docs.find((d) => d.id === doc.id)).toBeUndefined()
  })
  it('admin menerbitkan: published_at terisi, publik bisa membaca, masuk indeks cari', async () => {
    const p = await move(admin, doc.id, 'published')
    expect(p.published_at).toBeTruthy()
    const r = await payload.find({ collection: 'prompts', overrideAccess: false })
    expect(r.docs.map((d) => d.id)).toContain(doc.id)
    expect((await search(payload, 'ringkas')).map((h) => h.slug)).toContain('ringkas-bacaan')
  })
  it('editor tidak bisa menyunting konten yang sudah terbit', async () => {
    await expect(
      payload.update({ collection: 'prompts', id: doc.id, data: { title: 'Ubah' }, ...as(editor) }),
    ).rejects.toThrow()
  })
  it('ganti slug konten terbit membuat redirect 301', async () => {
    await payload.update({ collection: 'prompts', id: doc.id, data: { slug: 'ringkas-teks' }, ...as(admin) })
    const r = await payload.find({ collection: 'slug-redirects', overrideAccess: true })
    expect(r.docs[0]).toMatchObject({
      from_path: '/prompt-library/ringkas-bacaan',
      to_path: '/prompt-library/ringkas-teks',
      status_code: 301,
    })
  })
  it('arsip mengeluarkan konten dari pencarian', async () => {
    await move(admin, doc.id, 'archived')
    expect(await search(payload, 'ringkas')).toHaveLength(0)
  })
  it('audit log mencatat perpindahan status, hanya admin yang boleh membaca', async () => {
    const log = await payload.find({
      collection: 'audit-log',
      where: { entity_id: { equals: String(doc.id) } },
      overrideAccess: true,
    })
    expect(log.docs.map((l) => l.action)).toEqual(
      expect.arrayContaining([
        'create',
        'status:draft->review',
        'status:review->published',
        'status:published->archived',
      ]),
    )
    await expect(payload.find({ collection: 'audit-log', ...as(editor) })).rejects.toThrow()
  })
})

describe('validasi konten', () => {
  it('variabel {{x}} yang tidak dideklarasikan ditolak', async () => {
    await expect(
      mk(admin, prompt({ slug: 'bad', prompt_body: 'Halo {{nama}}', variables: [] })),
    ).rejects.toThrow()
  })
  it('skema variabel yang salah ditolak', async () => {
    await expect(
      mk(admin, prompt({ slug: 'bad2', variables: [{ key: 'Topik Besar', label: 'x', type: 'text' }] })),
    ).rejects.toThrow()
  })
  it('alat tidak bisa terbit tanpa last_verified_at; next_review_at otomatis +60 hari', async () => {
    const t = await mk(
      admin,
      {
        title: 'Alat Uji',
        slug: 'alat-uji',
        excerpt: 'Alat untuk uji.',
        category: cat.id,
        official_url: 'https://contoh.test',
        pricing_summary: 'belum tersedia',
        free_tier_details: 'belum tersedia',
      },
      'ai-tools',
    )
    await move(admin, t.id, 'review', 'ai-tools')
    await expect(move(admin, t.id, 'published', 'ai-tools')).rejects.toThrow(/verifikasi/)
    const v = await payload.update({
      collection: 'ai-tools',
      id: t.id,
      data: { last_verified_at: '2026-12-01T00:00:00.000Z', status: 'published' } as any,
      ...as(admin),
    })
    expect(v.next_review_at?.slice(0, 10)).toBe('2027-01-30')
  })
  it('tautan resmi harus https', async () => {
    await expect(
      mk(
        admin,
        {
          title: 'A',
          slug: 'a-http',
          excerpt: 'x',
          category: cat.id,
          official_url: 'http://x.test',
          pricing_summary: 'x',
          free_tier_details: 'x',
        },
        'ai-tools',
      ),
    ).rejects.toThrow()
  })
})

describe('pengaturan situs dan pencarian', () => {
  it('AdSense mati dan NPA nyala secara default', async () => {
    const s = await payload.findGlobal({ slug: 'site-settings', ...as(admin) })
    expect(s).toMatchObject({ adsense_enabled: false, adsense_npa_mode: true })
  })
  it('editor tidak bisa membaca atau mengubah pengaturan iklan', async () => {
    await expect(
      payload.updateGlobal({ slug: 'site-settings', data: { adsense_enabled: true }, ...as(editor) }),
    ).rejects.toThrow()
  })
  it('admin mengubah kill switch dan perubahan tercatat di audit', async () => {
    await payload.updateGlobal({ slug: 'site-settings', data: { adsense_enabled: true }, ...as(admin) })
    const log = await payload.find({
      collection: 'audit-log',
      where: { entity_type: { equals: 'site-settings' } },
      overrideAccess: true,
    })
    expect(log.docs.some((l) => l.diff_summary === 'adsense_enabled=true')).toBe(true)
  })
  it('pencarian toleran aksen dan salah ketik', async () => {
    const d = await mk(
      admin,
      prompt({ slug: 'kuis-biologi', title: 'Susun kuis fotosíntesis', excerpt: 'Soal latihan biologi.' }),
    )
    await move(admin, d.id, 'review')
    await move(admin, d.id, 'published')
    expect((await search(payload, 'fotosintesis')).map((h) => h.slug)).toContain('kuis-biologi')
    expect((await search(payload, 'fotosintesi')).map((h) => h.slug)).toContain('kuis-biologi')
  })
})

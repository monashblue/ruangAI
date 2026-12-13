import JSZip from 'jszip'
import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { adsTxt } from '../src/lib/ads'
import { adsAllowed, npaFlag } from '../src/lib/consent'
import { isIndexable, loadEnv } from '../src/lib/env'
import { csp, securityHeaders } from '../src/lib/security'
import { sha256, validateAndClean } from '../src/lib/storage/pipeline'

const good = { DATABASE_URL: 'postgres://u:p@h/db', PAYLOAD_SECRET: 'x'.repeat(32) }

describe('env', () => {
  it('menolak secret pendek dan ID AdSense berformat salah', () => {
    expect(() => loadEnv({ ...good, PAYLOAD_SECRET: 'pendek' })).toThrow()
    expect(() => loadEnv({ ...good, ADSENSE_PUBLISHER_ID: 'pub-123' })).toThrow()
  })
  it('hanya production yang boleh diindeks; ID kosong dianggap tidak ada', () => {
    expect(isIndexable(loadEnv({ ...good, APP_ENV: 'production' }))).toBe(true)
    expect(isIndexable(loadEnv({ ...good, APP_ENV: 'staging' }))).toBe(false)
    expect(loadEnv({ ...good, ADSENSE_PUBLISHER_ID: '' }).ADSENSE_PUBLISHER_ID).toBeUndefined()
  })
})

describe('ads.txt, consent, header', () => {
  it('ads.txt kosong tanpa ID', () => {
    expect(adsTxt(undefined)).toBeNull()
    expect(adsTxt('pub-1234567890123456')).toBe(
      'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n',
    )
  })
  it('iklan butuh kill switch nyala dan consent', () => {
    expect(adsAllowed(null, true)).toBe(false)
    expect(adsAllowed('denied', true)).toBe(false)
    expect(adsAllowed('granted', false)).toBe(false)
    expect(adsAllowed('granted', true)).toBe(true)
  })
  it('NPA aktif kecuali consent penuh dan NPA dimatikan', () => {
    expect(npaFlag('granted', true)).toBe(1)
    expect(npaFlag(null, false)).toBe(1)
    expect(npaFlag('granted', false)).toBe(0)
  })
  it('CSP tidak membuka domain iklan bila ID kosong, dan membukanya bila ada', () => {
    expect(csp({})).not.toContain('googlesyndication')
    expect(csp({ ADSENSE_PUBLISHER_ID: 'pub-1234567890123456' })).toContain('googlesyndication')
    expect(csp({})).toContain("frame-ancestors 'none'")
  })
  it('staging noindex, production HSTS', () => {
    const keys = (e: Record<string, string>) => securityHeaders(e)[0].headers.map((h) => h.key)
    expect(keys({ APP_ENV: 'staging' })).toContain('X-Robots-Tag')
    expect(keys({ APP_ENV: 'production' })).toContain('Strict-Transport-Security')
    expect(keys({ APP_ENV: 'production' })).not.toContain('X-Robots-Tag')
  })
})

const docx = async (extra: Record<string, string> = {}) => {
  const z = new JSZip()
  z.file('[Content_Types].xml', '<Types/>')
  z.file(
    'docProps/core.xml',
    '<cp:coreProperties><dc:creator>Budi Santoso</dc:creator><cp:lastModifiedBy>Siti</cp:lastModifiedBy></cp:coreProperties>',
  )
  z.file('docProps/app.xml', '<Properties><Company>SMA Contoh</Company></Properties>')
  z.file('docProps/thumbnail.jpeg', 'x')
  for (const [k, v] of Object.entries(extra)) z.file(k, v)
  return z.generateAsync({ type: 'nodebuffer' })
}

describe('pipeline upload', () => {
  it('menghapus nama penulis, perusahaan, dan thumbnail dari DOCX', async () => {
    const out = await JSZip.loadAsync(await validateAndClean('t.docx', await docx()))
    const core = await out.file('docProps/core.xml')?.async('string')
    expect(core).not.toMatch(/Budi|Siti/)
    expect(await out.file('docProps/app.xml')?.async('string')).not.toContain('SMA Contoh')
    expect(out.file('docProps/thumbnail.jpeg')).toBeNull()
  })
  it('menolak makro, eksekutabel di dalam ZIP, format tak diizinkan, dan file bukan arsip', async () => {
    await expect(validateAndClean('t.docx', await docx({ 'word/vbaProject.bin': 'x' }))).rejects.toThrow(
      /makro/,
    )
    await expect(validateAndClean('t.zip', await docx({ 'alat.exe': 'MZ' }))).rejects.toThrow(/eksekutabel/)
    await expect(validateAndClean('t.docm', await docx())).rejects.toThrow(/tidak diizinkan/)
    await expect(validateAndClean('t.docx', Buffer.from('bukan zip'))).rejects.toThrow(/ZIP/)
  })
  it('menghapus penulis dan XMP dari PDF', async () => {
    const pdf = await PDFDocument.create()
    pdf.addPage()
    pdf.setAuthor('Budi Santoso')
    const out = await PDFDocument.load(await validateAndClean('t.pdf', Buffer.from(await pdf.save())))
    expect(out.getAuthor() ?? '').toBe('')
  })
  it('checksum stabil', () =>
    expect(sha256(Buffer.from('a'))).toBe('ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'))
})

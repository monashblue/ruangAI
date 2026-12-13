import { describe, expect, it } from 'vitest'
import { absolute, articleLd, clip, jsonLd, parseVerification, sitemapXml, softwareLd } from '../src/lib/seo'

describe('seo', () => {
  it('memotong deskripsi di batas kata dan menambah elipsis', () => {
    const c = clip('kata '.repeat(60), 50)
    expect(c.length).toBeLessThanOrEqual(50)
    expect(c.endsWith('…')).toBe(true)
    expect(c).not.toMatch(/ka…$/)
    expect(clip('pendek')).toBe('pendek')
  })
  it('JSON-LD tidak bisa menutup tag script', () => {
    expect(jsonLd({ a: '</script><b>' })).not.toContain('</script>')
  })
  it('URL absolut memakai PUBLIC_URL', () =>
    expect(absolute('/x', 'https://contoh.test')).toBe('https://contoh.test/x'))
  it('tag verifikasi: hanya Google dan Bing, isi dibatasi', () => {
    expect(parseVerification('<meta name="google-site-verification" content="abcDEF123_-xyz">')).toEqual({
      name: 'google-site-verification',
      content: 'abcDEF123_-xyz',
    })
    expect(parseVerification('<meta name="msvalidate.01" content="ABCDEF0123456789">')?.name).toBe(
      'msvalidate.01',
    )
    expect(parseVerification('<meta name="robots" content="noindex-noindex">')).toBeNull()
    expect(
      parseVerification('<meta name="google-site-verification" content="x"><script>alert(1)</script>'),
    ).toBeNull()
    expect(parseVerification(null)).toBeNull()
  })
  it('sitemap meng-escape karakter XML dan memuat lastmod', () => {
    const x = sitemapXml([{ path: '/a?x=1&y=2', lastmod: '2026-12-12T10:00:00.000Z' }])
    expect(x).toContain('&amp;')
    expect(x).toContain('<lastmod>2026-12-12</lastmod>')
  })
  it('skema alat tidak memuat rating atau harga', () => {
    const s = JSON.stringify(
      softwareLd({ name: 'A', description: 'd', path: '/ai-directory/a', officialUrl: 'https://a.test' }),
    )
    expect(s).not.toMatch(/aggregateRating|offers|review/)
  })
  it('skema artikel tidak menyebut penulis', () =>
    expect(articleLd({ title: 't', description: 'd', path: '/p' })).not.toHaveProperty('author'))
})

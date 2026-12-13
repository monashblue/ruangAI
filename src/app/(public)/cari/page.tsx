import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumb } from '@/components/Breadcrumb'
import { getLatestPublishedContent, getPublicPayload } from '@/lib/content'
import { search } from '@/lib/search'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

function normalizeQuery(raw?: string | string[]): string {
  const val = Array.isArray(raw) ? raw[0] : raw
  return (val ?? '').trim().slice(0, 100)
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}): Promise<Metadata> {
  const sp = await searchParams
  const q = normalizeQuery(sp.q)
  return pageMetadata({
    title: q ? `Hasil pencarian untuk ${q}` : 'Pencarian',
    description: 'Cari templat prompt dan alat AI di RuangAI.',
    path: '/cari',
    noindex: true,
  })
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const sp = await searchParams
  const q = normalizeQuery(sp.q)

  const payload = await getPublicPayload()
  const hits = q ? await search(payload, q) : []
  const promptHits = hits.filter((h) => h.collection === 'prompts')
  const toolHits = hits.filter((h) => h.collection === 'ai-tools')
  const fallbackLatest = q && hits.length === 0 ? await getLatestPublishedContent(3) : []

  return (
    <div>
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Pencarian' }]} />
      <h1>{q ? `Hasil untuk “${q}”` : 'Pencarian'}</h1>

      <search>
        <form className="search-page-form" action="/cari" method="get">
          <label className="sr" htmlFor="search-page-input">
            Kata kunci pencarian
          </label>
          <input
            id="search-page-input"
            name="q"
            type="search"
            maxLength={100}
            defaultValue={q}
            placeholder="Cari prompt atau alat AI"
            autoComplete="off"
          />
          <button type="submit" className="btn">
            Cari
          </button>
        </form>
      </search>

      {q && hits.length > 0 && (
        <>
          {promptHits.length > 0 && (
            <section aria-labelledby="search-prompts-heading">
              <h2 id="search-prompts-heading">Prompt Library ({promptHits.length})</h2>
              <ul className="list">
                {promptHits.map((hit) => (
                  <li key={`p-${hit.id}`}>
                    <Link href={`/prompt-library/${hit.slug}`}>{hit.title}</Link>
                    <p>{hit.excerpt}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {toolHits.length > 0 && (
            <section aria-labelledby="search-tools-heading">
              <h2 id="search-tools-heading">AI Directory ({toolHits.length})</h2>
              <ul className="list">
                {toolHits.map((hit) => (
                  <li key={`t-${hit.id}`}>
                    <Link href={`/ai-directory/${hit.slug}`}>{hit.title}</Link>
                    <p>{hit.excerpt}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {q && hits.length === 0 && (
        <div>
          <p>
            Tidak ada hasil yang cocok. Coba kata kunci lain atau telusuri{' '}
            <Link href="/prompt-library">Prompt Library</Link> dan{' '}
            <Link href="/ai-directory">AI Directory</Link>.
          </p>

          {fallbackLatest.length > 0 && (
            <section aria-labelledby="search-latest-heading">
              <h2 id="search-latest-heading">Konten terbit terbaru</h2>
              <ul className="list">
                {fallbackLatest.map((item) => (
                  <li key={`${item.module}-${item.id}`}>
                    <Link
                      href={
                        item.module === 'prompt-library'
                          ? `/prompt-library/${item.slug}`
                          : `/ai-directory/${item.slug}`
                      }
                    >
                      {item.title}
                    </Link>
                    <p>{item.excerpt}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

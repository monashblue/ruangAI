import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumb } from '@/components/Breadcrumb'
import { listPublishedModule } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

function parsePage(raw?: string | string[]): number {
  const str = Array.isArray(raw) ? raw[0] : raw
  const num = Number.parseInt(str ?? '1', 10)
  return Number.isFinite(num) && num >= 1 ? num : 1
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string | string[] }>
}): Promise<Metadata> {
  const sp = await searchParams
  const page = parsePage(sp.halaman)
  const path = page > 1 ? `/prompt-library?halaman=${page}` : '/prompt-library'

  return pageMetadata({
    title: page > 1 ? `Prompt Library, halaman ${page}` : 'Prompt Library',
    description: 'Kumpulan templat prompt berbahasa Indonesia dengan variabel yang dapat disesuaikan.',
    path,
    noindex: page > 1,
  })
}

export default async function PromptLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string | string[] }>
}) {
  const sp = await searchParams
  const page = parsePage(sp.halaman)
  const res = await listPublishedModule('prompts', page, 20)

  return (
    <div>
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Prompt Library' }]} />
      <h1>Prompt Library</h1>
      <p>
        Kumpulan templat prompt berbahasa Indonesia dengan variabel yang dapat disesuaikan sebelum disalin.
      </p>

      {res.items.length === 0 ? (
        <p>Belum ada konten yang diterbitkan.</p>
      ) : (
        <ul className="list">
          {res.items.map((item) => (
            <li key={item.id}>
              <Link href={`/prompt-library/${item.slug}`}>{item.title}</Link>
              <p>{item.excerpt}</p>
            </li>
          ))}
        </ul>
      )}

      {(res.hasPrevPage || res.hasNextPage) && (
        <nav className="pagination" aria-label="Halaman Prompt Library">
          {res.hasPrevPage && (
            <Link
              className="page-link"
              href={res.page - 1 <= 1 ? '/prompt-library' : `/prompt-library?halaman=${res.page - 1}`}
            >
              Sebelumnya
            </Link>
          )}
          <span className="muted">
            Halaman {res.page} dari {res.totalPages}
          </span>
          {res.hasNextPage && (
            <Link className="page-link" href={`/prompt-library?halaman=${res.page + 1}`}>
              Berikutnya
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}

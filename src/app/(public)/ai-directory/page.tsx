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
  const path = page > 1 ? `/ai-directory?halaman=${page}` : '/ai-directory'

  return pageMetadata({
    title: page > 1 ? `AI Directory, halaman ${page}` : 'AI Directory',
    description: 'Direktori alat AI dengan ringkasan harga, batasan paket gratis, dan tanggal verifikasi.',
    path,
    noindex: page > 1,
  })
}

export default async function AiDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string | string[] }>
}) {
  const sp = await searchParams
  const page = parsePage(sp.halaman)
  const res = await listPublishedModule('ai-tools', page, 20)

  return (
    <div>
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'AI Directory' }]} />
      <h1>AI Directory</h1>
      <p>Daftar alat AI dengan ringkasan harga, batasan paket gratis, dan tanggal verifikasi terbaru.</p>

      {res.items.length === 0 ? (
        <p>Belum ada konten yang diterbitkan.</p>
      ) : (
        <ul className="list">
          {res.items.map((item) => (
            <li key={item.id}>
              <Link href={`/ai-directory/${item.slug}`}>{item.title}</Link>
              <div className="meta-line">
                <span>
                  {item.lastVerifiedAt
                    ? `Diverifikasi ${item.lastVerifiedAt.slice(0, 10)}`
                    : 'Belum diverifikasi'}
                </span>
              </div>
              <p>{item.excerpt}</p>
            </li>
          ))}
        </ul>
      )}

      {(res.hasPrevPage || res.hasNextPage) && (
        <nav className="pagination" aria-label="Halaman AI Directory">
          {res.hasPrevPage && (
            <Link
              className="page-link"
              href={res.page - 1 <= 1 ? '/ai-directory' : `/ai-directory?halaman=${res.page - 1}`}
            >
              Sebelumnya
            </Link>
          )}
          <span className="muted">
            Halaman {res.page} dari {res.totalPages}
          </span>
          {res.hasNextPage && (
            <Link className="page-link" href={`/ai-directory?halaman=${res.page + 1}`}>
              Berikutnya
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}

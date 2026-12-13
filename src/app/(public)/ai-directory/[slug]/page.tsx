import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { Breadcrumb } from '@/components/Breadcrumb'
import { findSlugRedirect, getPublishedToolBySlug } from '@/lib/content'
import { jsonLd, pageMetadata, softwareLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedToolBySlug(slug)
  if (!doc) {
    return pageMetadata({
      title: 'Alat AI tidak ditemukan',
      description: 'Halaman alat AI yang diminta tidak tersedia.',
      path: `/ai-directory/${slug}`,
      noindex: true,
    })
  }
  return pageMetadata({
    title: doc.title,
    description: doc.excerpt,
    path: `/ai-directory/${doc.slug}`,
  })
}

export default async function AiToolDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedToolBySlug(slug)

  if (!doc) {
    const redirectTarget = await findSlugRedirect(`/ai-directory/${slug}`)
    if (redirectTarget) {
      permanentRedirect(redirectTarget)
    }
    notFound()
  }

  const ld = softwareLd({
    name: doc.title,
    description: doc.excerpt,
    path: `/ai-directory/${doc.slug}`,
    officialUrl: doc.officialUrl,
  })

  const reviewExpired = Boolean(doc.nextReviewAt && Date.parse(doc.nextReviewAt) < Date.now())

  return (
    <article>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: jsonLd escapes all '<' characters */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <Breadcrumb
        items={[
          { name: 'Beranda', path: '/' },
          { name: 'AI Directory', path: '/ai-directory' },
          { name: doc.title },
        ]}
      />
      <h1>{doc.title}</h1>
      {doc.categoryName && <p className="meta-line">{doc.categoryName}</p>}
      <p>{doc.excerpt}</p>

      {!doc.lastVerifiedAt && (
        <p className="warn">
          Belum diverifikasi: harga dan batasan paket gratis di bawah belum diperiksa terhadap sumber resmi.
        </p>
      )}
      {doc.lastVerifiedAt && reviewExpired && (
        <p className="warn">
          Perlu tinjauan ulang: tanggal verifikasi melewati jadwal peninjauan berikutnya.
        </p>
      )}

      <h2>Harga dan paket gratis</h2>
      <dl className="meta-grid">
        <div>
          <dt>Ringkasan harga</dt>
          <dd>{doc.pricingSummary}</dd>
        </div>
        <div>
          <dt>Terakhir diverifikasi</dt>
          <dd>{doc.lastVerifiedAt ? doc.lastVerifiedAt.slice(0, 10) : 'belum tersedia'}</dd>
        </div>
        <div>
          <dt>Tinjauan berikutnya</dt>
          <dd>{doc.nextReviewAt ? doc.nextReviewAt.slice(0, 10) : 'belum tersedia'}</dd>
        </div>
      </dl>

      <p>{doc.freeTierDetails}</p>

      <h2>Tautan resmi</h2>
      <p className="muted">
        Sebelum membuka layanan eksternal, jangan unggah data pribadi, data siswa, atau dokumen rahasia.
      </p>
      <a className="btn alt" href={doc.officialUrl} target="_blank" rel="noopener noreferrer">
        Buka situs resmi (tautan eksternal)
      </a>
    </article>
  )
}

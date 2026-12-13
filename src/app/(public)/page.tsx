import type { Metadata } from 'next'
import Link from 'next/link'
import { getLatestPublishedContent } from '@/lib/content'
import { pageMetadata, parseVerification } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  const googleVerif = parseVerification(process.env.SITE_VERIFICATION_GOOGLE)
  const bingVerif = parseVerification(process.env.SITE_VERIFICATION_BING)

  return pageMetadata({
    title: 'Beranda',
    description:
      'Prompt siap ubah dan direktori alat AI berbahasa Indonesia dengan batasan paket gratis yang ditulis jelas.',
    path: '/',
    verification: {
      ...(googleVerif ? { google: googleVerif.content } : {}),
      ...(bingVerif ? { other: { [bingVerif.name]: bingVerif.content } } : {}),
    },
  })
}

export default async function HomePage() {
  const latest = await getLatestPublishedContent(6)

  return (
    <div>
      <section className="hero">
        <h1>Prompt siap ubah dan katalog alat AI</h1>
        <p>Setiap alat mencantumkan batasan paket gratis dan tanggal terakhir diverifikasi.</p>
      </section>

      <div className="doors">
        <Link className="door" href="/prompt-library">
          <span className="eyebrow">Prompt Library</span>
          <h2>Prompt yang bisa Anda ubah sendiri</h2>
          <p>Isi variabel, lihat hasilnya, lalu salin untuk dipakai belajar atau mengajar.</p>
        </Link>
        <Link className="door" href="/ai-directory">
          <span className="eyebrow">AI Directory</span>
          <h2>Alat AI dan batasannya</h2>
          <p>Ringkasan fungsi, harga, batasan paket gratis, dan tanggal verifikasi.</p>
        </Link>
      </div>

      <section aria-labelledby="latest-heading">
        <h2 id="latest-heading">Konten terbit terbaru</h2>
        {latest.length === 0 ? (
          <p>Belum ada konten yang diterbitkan.</p>
        ) : (
          <ul className="list">
            {latest.map((item) => {
              const href =
                item.module === 'prompt-library'
                  ? `/prompt-library/${item.slug}`
                  : `/ai-directory/${item.slug}`
              return (
                <li key={`${item.module}-${item.id}`}>
                  <Link href={href}>{item.title}</Link>
                  <div className="meta-line">
                    <span>{item.module === 'prompt-library' ? 'Prompt Library' : 'AI Directory'}</span>
                    {item.categoryName && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{item.categoryName}</span>
                      </>
                    )}
                  </div>
                  <p>{item.excerpt}</p>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

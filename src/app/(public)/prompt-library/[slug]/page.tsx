import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { Breadcrumb } from '@/components/Breadcrumb'
import { PromptPlayground } from '@/components/PromptPlayground'
import { findSlugRedirect, getPublishedPromptBySlug } from '@/lib/content'
import { articleLd, jsonLd, pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const doc = await getPublishedPromptBySlug(slug)
  if (!doc) {
    return pageMetadata({
      title: 'Prompt tidak ditemukan',
      description: 'Halaman prompt yang diminta tidak tersedia.',
      path: `/prompt-library/${slug}`,
      noindex: true,
    })
  }
  return pageMetadata({
    title: doc.title,
    description: doc.excerpt,
    path: `/prompt-library/${doc.slug}`,
  })
}

export default async function PromptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getPublishedPromptBySlug(slug)

  if (!doc) {
    const redirectTarget = await findSlugRedirect(`/prompt-library/${slug}`)
    if (redirectTarget) {
      permanentRedirect(redirectTarget)
    }
    notFound()
  }

  const ld = articleLd({
    title: doc.title,
    description: doc.excerpt,
    path: `/prompt-library/${doc.slug}`,
    datePublished: doc.publishedAt,
    dateModified: doc.updatedAt,
  })

  return (
    <article>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: jsonLd escapes all '<' characters */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <Breadcrumb
        items={[
          { name: 'Beranda', path: '/' },
          { name: 'Prompt Library', path: '/prompt-library' },
          { name: doc.title },
        ]}
      />
      <h1>{doc.title}</h1>
      {doc.categoryName && <p className="meta-line">{doc.categoryName}</p>}
      <p>{doc.excerpt}</p>
      <PromptPlayground promptBody={doc.promptBody} variables={doc.variables} />
    </article>
  )
}

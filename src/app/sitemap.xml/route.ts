import { NextResponse } from 'next/server'
import { getPublicPayload } from '@/lib/content'
import { sitemapXml } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function GET() {
  const payload = await getPublicPayload()

  const [promptsRes, toolsRes] = await Promise.all([
    payload.find({
      collection: 'prompts',
      where: { status: { equals: 'published' } },
      limit: 500,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'ai-tools',
      where: { status: { equals: 'published' } },
      limit: 500,
      overrideAccess: false,
    }),
  ])

  const entries = [
    { path: '/' },
    { path: '/prompt-library' },
    { path: '/ai-directory' },
    { path: '/tentang' },
    { path: '/kontak' },
    { path: '/kebijakan-editorial' },
    { path: '/kebijakan-privasi' },
    { path: '/syarat-penggunaan' },
    ...promptsRes.docs.map((doc) => ({
      path: `/prompt-library/${doc.slug}`,
      lastmod: (doc.updatedAt as string | undefined) || (doc.published_at as string | undefined),
    })),
    ...toolsRes.docs.map((doc) => ({
      path: `/ai-directory/${doc.slug}`,
      lastmod: (doc.updatedAt as string | undefined) || (doc.published_at as string | undefined),
    })),
  ]

  return new NextResponse(sitemapXml(entries), {
    status: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}

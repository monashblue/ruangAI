import type { Metadata } from 'next'

export function clip(text: string, max = 160): string {
  const normalized = text.trim()
  if (normalized.length <= max) {
    return normalized
  }
  const budget = Math.max(1, max - 1)
  const slice = normalized.slice(0, budget)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice
  return `${cut.trimEnd()}…`
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function normalizeBaseUrl(raw?: string): string {
  const trimmed = raw?.trim()
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/+$/, '')
  }
  return 'http://localhost:3000'
}

export function absolute(path: string, baseUrl = process.env.PUBLIC_URL): string {
  const cleanBase = normalizeBaseUrl(baseUrl)
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${cleanBase}${cleanPath}`
}

export function parseVerification(
  metaTag: string | null | undefined,
): { name: 'google-site-verification' | 'msvalidate.01'; content: string } | null {
  if (!metaTag) return null
  const trimmed = metaTag.trim()
  const match = trimmed.match(
    /^<meta\s+name="(google-site-verification|msvalidate\.01)"\s+content="([A-Za-z0-9_-]{4,128})"\s*\/?>$/,
  )
  if (!match) return null
  return {
    name: match[1] as 'google-site-verification' | 'msvalidate.01',
    content: match[2],
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function sitemapXml(
  entries: Array<{ path: string; lastmod?: string }>,
  baseUrl = process.env.PUBLIC_URL || 'http://localhost:3000',
): string {
  const urls = entries
    .map((entry) => {
      const loc = escapeXml(absolute(entry.path, baseUrl))
      const lastmodTag = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod.slice(0, 10))}</lastmod>` : ''
      return `<url><loc>${loc}</loc>${lastmodTag}</url>`
    })
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
}

export function softwareLd(input: { name: string; description: string; path: string; officialUrl: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: input.name,
    description: clip(input.description),
    url: absolute(input.path),
    sameAs: input.officialUrl,
    applicationCategory: 'EducationalApplication',
  }
}

export function articleLd(input: {
  title: string
  description: string
  path: string
  datePublished?: string
  dateModified?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: clip(input.description),
    url: absolute(input.path),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  }
}

export interface BreadcrumbEntry {
  name: string
  path?: string
}

export function breadcrumbLd(items: BreadcrumbEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absolute(item.path) } : {}),
    })),
  }
}

export function pageMetadata(input: {
  title: string
  description: string
  path: string
  noindex?: boolean
  verification?: Metadata['verification']
}): Metadata {
  const fullTitle = `${input.title} · RuangAI`
  const description = clip(input.description, 160)
  const url = absolute(input.path)
  const indexable = process.env.APP_ENV === 'production' && !input.noindex

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: 'RuangAI',
      locale: 'id_ID',
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description,
    },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    ...(input.verification ? { verification: input.verification } : {}),
  }
}

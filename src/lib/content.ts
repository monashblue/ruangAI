import { getPayload, type Payload } from 'payload'
import { sanitizeRuntimeEnv } from './env'

export interface PublicListItem {
  id: number | string
  module: 'prompt-library' | 'ai-directory'
  title: string
  slug: string
  excerpt: string
  publishedAt?: string
  categoryName?: string
  lastVerifiedAt?: string
  nextReviewAt?: string
}

export interface PromptDetail {
  id: number | string
  title: string
  slug: string
  excerpt: string
  categoryName?: string
  promptBody: string
  variables: Array<{ key: string; label: string; type: 'text' | 'textarea' | 'select' }>
  publishedAt?: string
  updatedAt?: string
}

export interface AiToolDetail {
  id: number | string
  title: string
  slug: string
  excerpt: string
  categoryName?: string
  officialUrl: string
  pricingSummary: string
  freeTierDetails: string
  lastVerifiedAt?: string
  nextReviewAt?: string
  publishedAt?: string
  updatedAt?: string
}

export interface PaginatedModuleResult {
  items: PublicListItem[]
  page: number
  totalPages: number
  totalDocs: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

function getCategoryName(category: unknown): string | undefined {
  if (category && typeof category === 'object' && 'name' in category) {
    const name = (category as { name?: unknown }).name
    return typeof name === 'string' && name.trim() !== '' ? name : undefined
  }
  return undefined
}

export async function getPublicPayload(): Promise<Payload> {
  sanitizeRuntimeEnv()
  const { default: config } = await import('@payload-config')
  return getPayload({ config })
}

export async function getLatestPublishedContent(limit = 6): Promise<PublicListItem[]> {
  const payload = await getPublicPayload()
  const [promptsRes, toolsRes] = await Promise.all([
    payload.find({
      collection: 'prompts',
      limit,
      sort: '-published_at,-createdAt',
      overrideAccess: false,
    }),
    payload.find({
      collection: 'ai-tools',
      limit,
      sort: '-published_at,-createdAt',
      overrideAccess: false,
    }),
  ])

  const combined: PublicListItem[] = [
    ...promptsRes.docs.map((doc) => ({
      id: doc.id,
      module: 'prompt-library' as const,
      title: String(doc.title),
      slug: String(doc.slug),
      excerpt: String(doc.excerpt),
      publishedAt: (doc.published_at as string | undefined) || (doc.createdAt as string | undefined),
      categoryName: getCategoryName(doc.category),
    })),
    ...toolsRes.docs.map((doc) => ({
      id: doc.id,
      module: 'ai-directory' as const,
      title: String(doc.title),
      slug: String(doc.slug),
      excerpt: String(doc.excerpt),
      publishedAt: (doc.published_at as string | undefined) || (doc.createdAt as string | undefined),
      categoryName: getCategoryName(doc.category),
      lastVerifiedAt: doc.last_verified_at as string | undefined,
      nextReviewAt: doc.next_review_at as string | undefined,
    })),
  ]

  combined.sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0
    return tb - ta
  })

  return combined.slice(0, limit)
}

export async function listPublishedModule(
  collection: 'prompts' | 'ai-tools',
  rawPage = 1,
  limit = 20,
): Promise<PaginatedModuleResult> {
  const payload = await getPublicPayload()
  const safePage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const res = await payload.find({
    collection,
    page: safePage,
    limit,
    sort: '-published_at,-createdAt',
    overrideAccess: false,
  })

  const mod = collection === 'prompts' ? 'prompt-library' : 'ai-directory'
  const items: PublicListItem[] = res.docs.map((doc) => {
    const raw = doc as unknown as Record<string, unknown>
    return {
      id: doc.id,
      module: mod,
      title: String(raw.title ?? ''),
      slug: String(raw.slug ?? ''),
      excerpt: String(raw.excerpt ?? ''),
      publishedAt: (raw.published_at as string | undefined) || (raw.createdAt as string | undefined),
      categoryName: getCategoryName(raw.category),
      lastVerifiedAt: raw.last_verified_at as string | undefined,
      nextReviewAt: raw.next_review_at as string | undefined,
    }
  })

  return {
    items,
    page: res.page ?? safePage,
    totalPages: Math.max(1, res.totalPages ?? 1),
    totalDocs: res.totalDocs ?? items.length,
    hasPrevPage: Boolean(res.hasPrevPage),
    hasNextPage: Boolean(res.hasNextPage),
  }
}

export async function findSlugRedirect(fromPath: string): Promise<string | null> {
  const payload = await getPublicPayload()
  const res = await payload.find({
    collection: 'slug-redirects',
    where: { from_path: { equals: fromPath } },
    limit: 1,
    overrideAccess: false,
  })
  const target = res.docs[0]?.to_path
  return typeof target === 'string' && target.trim() !== '' ? target : null
}

export async function getPublishedPromptBySlug(slug: string): Promise<PromptDetail | null> {
  const payload = await getPublicPayload()
  const res = await payload.find({
    collection: 'prompts',
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: false,
  })
  const doc = res.docs[0]
  if (!doc) return null

  return {
    id: doc.id,
    title: String(doc.title),
    slug: String(doc.slug),
    excerpt: String(doc.excerpt),
    categoryName: getCategoryName(doc.category),
    promptBody: String(doc.prompt_body),
    variables: Array.isArray(doc.variables)
      ? (doc.variables as Array<{ key: string; label: string; type: 'text' | 'textarea' | 'select' }>)
      : [],
    publishedAt: doc.published_at as string | undefined,
    updatedAt: doc.updatedAt as string | undefined,
  }
}

export async function getPublishedToolBySlug(slug: string): Promise<AiToolDetail | null> {
  const payload = await getPublicPayload()
  const res = await payload.find({
    collection: 'ai-tools',
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: false,
  })
  const doc = res.docs[0]
  if (!doc) return null

  return {
    id: doc.id,
    title: String(doc.title),
    slug: String(doc.slug),
    excerpt: String(doc.excerpt),
    categoryName: getCategoryName(doc.category),
    officialUrl: String(doc.official_url),
    pricingSummary: String(doc.pricing_summary),
    freeTierDetails: String(doc.free_tier_details),
    lastVerifiedAt: doc.last_verified_at as string | undefined,
    nextReviewAt: doc.next_review_at as string | undefined,
    publishedAt: doc.published_at as string | undefined,
    updatedAt: doc.updatedAt as string | undefined,
  }
}

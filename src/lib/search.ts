import type { Payload } from 'payload'

export interface SearchHit {
  id: number | string
  collection: 'prompts' | 'ai-tools'
  title: string
  slug: string
  excerpt: string
  score: number
}

function foldAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function trigrams(text: string): Set<string> {
  const padded = `  ${text} `
  const set = new Set<string>()
  for (let i = 0; i <= padded.length - 3; i++) {
    set.add(padded.slice(i, i + 3))
  }
  return set
}

function similarity(a: string, b: string): number {
  const ta = trigrams(a)
  const tb = trigrams(b)
  if (ta.size === 0 || tb.size === 0) return 0
  let intersection = 0
  for (const t of ta) {
    if (tb.has(t)) intersection++
  }
  return (2 * intersection) / (ta.size + tb.size)
}

function scoreField(queryNorm: string, text: string): number {
  const textNorm = foldAccents(text)
  if (!textNorm) return 0
  if (textNorm.includes(queryNorm)) return 1.0
  const words = textNorm.split(/\s+/)
  let best = similarity(queryNorm, textNorm)
  for (const w of words) {
    if (w.startsWith(queryNorm) || queryNorm.startsWith(w)) {
      best = Math.max(best, 0.85)
    }
    best = Math.max(best, similarity(queryNorm, w))
  }
  return best
}

export async function search(payload: Payload, rawQuery: string): Promise<SearchHit[]> {
  const queryNorm = foldAccents(rawQuery)
  if (!queryNorm) return []

  const [promptsRes, toolsRes] = await Promise.all([
    payload.find({
      collection: 'prompts',
      where: { status: { equals: 'published' } },
      limit: 100,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'ai-tools',
      where: { status: { equals: 'published' } },
      limit: 100,
      overrideAccess: false,
    }),
  ])

  const hits: SearchHit[] = []

  for (const rawDoc of promptsRes.docs) {
    const doc = rawDoc as unknown as Record<string, unknown>
    const score = Math.max(
      scoreField(queryNorm, String(doc.title ?? '')),
      scoreField(queryNorm, String(doc.excerpt ?? '')) * 0.9,
      scoreField(queryNorm, String(doc.prompt_body ?? '')) * 0.7,
    )
    if (score >= 0.45) {
      hits.push({
        id: doc.id as number | string,
        collection: 'prompts',
        title: String(doc.title ?? ''),
        slug: String(doc.slug ?? ''),
        excerpt: String(doc.excerpt ?? ''),
        score,
      })
    }
  }

  for (const rawDoc of toolsRes.docs) {
    const doc = rawDoc as unknown as Record<string, unknown>
    const score = Math.max(
      scoreField(queryNorm, String(doc.title ?? '')),
      scoreField(queryNorm, String(doc.excerpt ?? '')) * 0.9,
      scoreField(queryNorm, String(doc.pricing_summary ?? '')) * 0.6,
    )
    if (score >= 0.45) {
      hits.push({
        id: doc.id as number | string,
        collection: 'ai-tools',
        title: String(doc.title ?? ''),
        slug: String(doc.slug ?? ''),
        excerpt: String(doc.excerpt ?? ''),
        score,
      })
    }
  }

  hits.sort((a, b) => b.score - a.score)
  return hits
}

import { NextResponse } from 'next/server'
import { getPublicPayload } from '@/lib/content'
import { search } from '@/lib/search'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = (searchParams.get('q') ?? '').trim().slice(0, 100)
  if (!q) {
    return NextResponse.json({ query: '', results: [] })
  }
  const payload = await getPublicPayload()
  const results = await search(payload, q)
  return NextResponse.json({ query: q, results })
}

import { NextResponse } from 'next/server'
import { getPublicPayload } from '@/lib/content'
import { formatError } from '@/lib/errors'

export async function GET() {
  try {
    const payload = await getPublicPayload()
    await payload.count({ collection: 'categories', overrideAccess: true })
    return NextResponse.json({
      status: 'ok',
      database: process.env.DATABASE_URL ? 'postgres' : 'memory',
    })
  } catch (err) {
    console.error(formatError(err, { path: '/api/health', method: 'GET' }))
    return NextResponse.json({ status: 'error' }, { status: 503 })
  }
}

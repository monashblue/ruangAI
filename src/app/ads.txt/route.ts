import { NextResponse } from 'next/server'
import { adsTxt } from '@/lib/ads'

export async function GET() {
  const body = adsTxt(process.env.ADSENSE_PUBLISHER_ID)
  if (!body) {
    return new NextResponse('Not Found', { status: 404 })
  }
  return new NextResponse(body, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

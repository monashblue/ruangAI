import { NextResponse } from 'next/server'
import { absolute } from '@/lib/seo'

export async function GET() {
  const isProd = process.env.APP_ENV === 'production'
  const body = isProd
    ? `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`
    : 'User-agent: *\nDisallow: /\n'

  return new NextResponse(body, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

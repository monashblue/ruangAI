export function csp(env: Record<string, string | undefined> = {}): string {
  const hasAds = Boolean(env.ADSENSE_PUBLISHER_ID && env.ADSENSE_PUBLISHER_ID.trim() !== '')
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(env.APP_ENV === 'development' || env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []),
    ...(hasAds
      ? [
          'https://pagead2.googlesyndication.com',
          'https://googleads.g.doubleclick.net',
          'https://adservice.google.com',
        ]
      : []),
  ].join(' ')

  const frameSrc = hasAds
    ? "'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com"
    : "'self'"

  const connectSrc = hasAds
    ? "'self' https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net"
    : "'self'"

  const imgSrc = hasAds
    ? "'self' data: blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net"
    : "'self' data: blob:"

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

export function securityHeaders(env: Record<string, string | undefined> = {}) {
  const appEnv = env.APP_ENV || 'development'
  const isPreviewDev = appEnv === 'development'
  const cspValue = isPreviewDev ? csp(env).replace("; frame-ancestors 'none'", '') : csp(env)

  const headers: Array<{ key: string; value: string }> = [
    { key: 'Content-Security-Policy', value: cspValue },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ]

  if (appEnv === 'production') {
    headers.push({
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000; includeSubDomains',
    })
  } else {
    headers.push({
      key: 'X-Robots-Tag',
      value: 'noindex, nofollow',
    })
  }

  return [
    {
      source: '/:path*',
      headers,
    },
  ]
}

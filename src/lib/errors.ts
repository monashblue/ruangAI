export function formatError(err: unknown, ctx: { path?: string; method?: string } = {}): string {
  const cleanPath = ctx.path ? ctx.path.split('?')[0] : undefined
  const message = err instanceof Error ? err.message : String(err)
  return JSON.stringify({
    level: 'error',
    ...(cleanPath ? { path: cleanPath } : {}),
    ...(ctx.method ? { method: ctx.method } : {}),
    message,
    timestamp: new Date().toISOString(),
  })
}

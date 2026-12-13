export function adsTxt(publisherId?: string): string | null {
  if (!publisherId || !/^pub-\d{16}$/.test(publisherId.trim())) {
    return null
  }
  return `google.com, ${publisherId.trim()}, DIRECT, f08c47fec0942fa0\n`
}

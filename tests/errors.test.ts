import { expect, it } from 'vitest'
import { formatError } from '../src/lib/errors'

it('log galat tidak membawa query string', () => {
  const line = JSON.parse(formatError(new Error('gagal'), { path: '/cari?q=nama-siswa', method: 'GET' }))
  expect(line).toMatchObject({ level: 'error', path: '/cari', message: 'gagal' })
  expect(JSON.stringify(line)).not.toContain('nama-siswa')
})

import { z } from 'zod'

const envSchema = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== '' ? v.trim() : undefined)),
  PAYLOAD_SECRET: z.string().min(32, 'PAYLOAD_SECRET minimal 32 karakter'),
  PUBLIC_URL: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== '' ? v.trim() : 'http://localhost:3000')),
  ADSENSE_PUBLISHER_ID: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== '' ? v.trim() : undefined))
    .refine((v) => v === undefined || /^pub-\d{16}$/.test(v), {
      message: 'Format ADSENSE_PUBLISHER_ID harus pub- diikuti 16 digit',
    }),
  CONTACT_EMAIL: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== '' ? v.trim() : undefined)),
  SITE_VERIFICATION_GOOGLE: z.string().optional(),
  SITE_VERIFICATION_BING: z.string().optional(),
})

export type AppEnv = z.infer<typeof envSchema>

export function loadEnv(raw: Record<string, string | undefined> = process.env): AppEnv {
  return envSchema.parse(raw)
}

export function isIndexable(env: Pick<AppEnv, 'APP_ENV'>): boolean {
  return env.APP_ENV === 'production'
}

export function sanitizeRuntimeEnv(): void {
  const dbUrl = process.env.DATABASE_URL?.trim()
  // Di produksi nilai salah dibiarkan agar koneksi gagal keras, bukan jatuh ke database memori.
  if (process.env.APP_ENV !== 'production' && dbUrl && !/^postgres(ql)?:\/\//i.test(dbUrl)) {
    delete process.env.DATABASE_URL
  }

  const testDbUrl = process.env.TEST_DATABASE_URL?.trim()
  if (testDbUrl && !/^postgres(ql)?:\/\//i.test(testDbUrl)) {
    delete process.env.TEST_DATABASE_URL
  }

  const publicUrl = process.env.PUBLIC_URL?.trim()
  if (publicUrl && !/^https?:\/\//i.test(publicUrl)) {
    delete process.env.PUBLIC_URL
  }

  const payloadSecret = process.env.PAYLOAD_SECRET?.trim()
  if (payloadSecret === 'PAYLOAD_SECRET') {
    delete process.env.PAYLOAD_SECRET
  }

  const contactEmail = process.env.CONTACT_EMAIL?.trim()
  if (contactEmail && !contactEmail.includes('@')) {
    delete process.env.CONTACT_EMAIL
  }
}

export function getContactEmail(raw: Record<string, string | undefined> = process.env): string | undefined {
  const value = raw.CONTACT_EMAIL?.trim()
  return value && value.length > 0 && value.includes('@') ? value : undefined
}

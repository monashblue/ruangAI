import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { type Access, buildConfig, type CollectionConfig } from 'payload'
import sharp from 'sharp'
import { memoryDbAdapter } from './lib/memoryDbAdapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isAdmin: Access = ({ req }) => req.user?.role === 'admin'
const isStaff: Access = ({ req }) => req.user?.role === 'admin' || req.user?.role === 'editor'

const readPublishedOrStaff: Access = ({ req }) => {
  if (req.user?.role === 'admin' || req.user?.role === 'editor') {
    return true
  }
  return { status: { equals: 'published' } }
}

const VALID_VAR_KEY = /^[a-z][a-z0-9_]*$/

function extractTemplateVars(body: string): string[] {
  const matches = body.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)
  return Array.from(matches, (m) => m[1].trim())
}

function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(isoDate)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString()
}

function makeEditorialHooks(
  collectionSlug: 'prompts' | 'ai-tools',
  urlPrefix: string,
  extraValidate?: (args: {
    data: Record<string, unknown>
    originalDoc?: Record<string, unknown>
    operation: 'create' | 'update'
  }) => void,
): NonNullable<CollectionConfig['hooks']> {
  return {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        const nextData = { ...data }

        if (operation === 'create') {
          nextData.status = 'draft'
          if (!nextData.author && req.user?.id) {
            nextData.author = req.user.id
          }
        }

        if (operation === 'update' && originalDoc) {
          const prevStatus = String(originalDoc.status ?? 'draft')
          const nextStatus = String(nextData.status ?? prevStatus)

          if (prevStatus === 'published' && req.user?.role !== 'admin') {
            throw new Error('Hanya admin yang boleh menyunting konten yang sudah terbit')
          }

          if (nextStatus !== prevStatus) {
            if (prevStatus === 'draft' && nextStatus === 'published') {
              throw new Error('Konten dari draft tidak bisa langsung diterbitkan; harus melalui review')
            }
            if ((nextStatus === 'published' || nextStatus === 'archived') && req.user?.role !== 'admin') {
              throw new Error('Hanya admin yang dapat menerbitkan atau mengarsipkan konten')
            }
            if (nextStatus === 'published' && !nextData.published_at && !originalDoc.published_at) {
              nextData.published_at = new Date().toISOString()
            }
          }
        }

        if (extraValidate) {
          extraValidate({ data: nextData, originalDoc, operation })
        }

        return nextData
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation === 'create') {
          await req.payload.create({
            collection: 'audit-log',
            data: {
              action: 'create',
              entity_type: collectionSlug,
              entity_id: String(doc.id),
              actor: req.user?.id ?? null,
            },
            overrideAccess: true,
            req,
          })
          return doc
        }

        if (operation === 'update' && previousDoc) {
          if (previousDoc.status !== doc.status) {
            await req.payload.create({
              collection: 'audit-log',
              data: {
                action: `status:${previousDoc.status}->${doc.status}`,
                entity_type: collectionSlug,
                entity_id: String(doc.id),
                actor: req.user?.id ?? null,
              },
              overrideAccess: true,
              req,
            })
          }

          if (previousDoc.status === 'published' && previousDoc.slug !== doc.slug) {
            await req.payload.create({
              collection: 'slug-redirects',
              data: {
                from_path: `${urlPrefix}/${previousDoc.slug}`,
                to_path: `${urlPrefix}/${doc.slug}`,
                status_code: 301,
              },
              overrideAccess: true,
              req,
            })
          }
        }

        return doc
      },
    ],
  }
}

const usePostgres = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '')

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || 'ruangai-ai-studio-fallback-secret-min-32-chars',
  sharp,
  editor: lexicalEditor(),
  db: usePostgres
    ? postgresAdapter({
        pool: { connectionString: process.env.DATABASE_URL },
        push: false,
      })
    : memoryDbAdapter(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  admin: {
    user: 'users',
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    {
      slug: 'users',
      auth: {
        maxLoginAttempts: 5,
        lockTime: 600 * 1000,
      },
      admin: {
        useAsTitle: 'email',
      },
      access: {
        create: async ({ req }) => {
          if (req.user?.role === 'admin') return true
          const existing = await req.payload.count({ collection: 'users', overrideAccess: true })
          return existing.totalDocs === 0
        },
        read: ({ req }) => {
          if (!req.user) return false
          if (req.user.role === 'admin') return true
          return { id: { equals: req.user.id } }
        },
        update: ({ req }) => {
          if (!req.user) return false
          if (req.user.role === 'admin') return true
          return { id: { equals: req.user.id } }
        },
        delete: isAdmin,
      },
      hooks: {
        beforeChange: [
          async ({ data, operation, req }) => {
            if (operation === 'create') {
              const existing = await req.payload.count({ collection: 'users', overrideAccess: true })
              if (existing.totalDocs === 0) {
                return { ...data, role: 'admin' }
              }
            }
            return data
          },
        ],
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'role',
          type: 'select',
          options: ['admin', 'editor'],
          defaultValue: 'editor',
          required: true,
          access: {
            update: ({ req }) => req.user?.role === 'admin',
          },
        },
      ],
    },
    {
      slug: 'categories',
      admin: { useAsTitle: 'name' },
      access: {
        read: () => true,
        create: isStaff,
        update: isStaff,
        delete: isAdmin,
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        {
          name: 'module',
          type: 'select',
          options: ['prompt-library', 'ai-directory'],
          required: true,
        },
      ],
    },
    {
      slug: 'tags',
      admin: { useAsTitle: 'name' },
      access: {
        read: () => true,
        create: isStaff,
        update: isStaff,
        delete: isAdmin,
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
      ],
    },
    {
      slug: 'prompts',
      admin: { useAsTitle: 'title' },
      access: {
        read: readPublishedOrStaff,
        create: isStaff,
        update: isStaff,
        delete: isAdmin,
      },
      hooks: makeEditorialHooks('prompts', '/prompt-library', ({ data, originalDoc }) => {
        const body = String(data.prompt_body ?? originalDoc?.prompt_body ?? '')
        const vars = (data.variables ?? originalDoc?.variables ?? []) as Array<{
          key?: string
          label?: string
          type?: string
        }>
        const declared = new Set<string>()
        for (const v of vars) {
          if (!v.key || !VALID_VAR_KEY.test(v.key)) {
            throw new Error(`Kunci variabel tidak valid: ${v.key}`)
          }
          declared.add(v.key)
        }
        for (const used of extractTemplateVars(body)) {
          if (!declared.has(used)) {
            throw new Error(`Variabel {{${used}}} belum dideklarasikan di daftar variabel`)
          }
        }
      }),
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'excerpt', type: 'textarea', required: true },
        { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
        { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
        { name: 'prompt_body', type: 'textarea', required: true },
        {
          name: 'variables',
          type: 'array',
          fields: [
            { name: 'key', type: 'text', required: true },
            { name: 'label', type: 'text', required: true },
            {
              name: 'type',
              type: 'select',
              options: ['text', 'textarea', 'select'],
              defaultValue: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'status',
          type: 'select',
          options: ['draft', 'review', 'published', 'archived'],
          defaultValue: 'draft',
          required: true,
        },
        { name: 'author', type: 'relationship', relationTo: 'users' },
        { name: 'published_at', type: 'date' },
      ],
    },
    {
      slug: 'ai-tools',
      admin: { useAsTitle: 'title' },
      access: {
        read: readPublishedOrStaff,
        create: isStaff,
        update: isStaff,
        delete: isAdmin,
      },
      hooks: makeEditorialHooks('ai-tools', '/ai-directory', ({ data, originalDoc }) => {
        const officialUrl = String(data.official_url ?? originalDoc?.official_url ?? '')
        let parsed: URL
        try {
          parsed = new URL(officialUrl)
        } catch {
          throw new Error('official_url harus berupa URL yang valid')
        }
        if (parsed.protocol !== 'https:') {
          throw new Error('official_url wajib menggunakan protokol https://')
        }

        const nextStatus = String(data.status ?? originalDoc?.status ?? 'draft')
        const verifiedAt = (data.last_verified_at ?? originalDoc?.last_verified_at) as string | undefined
        if (nextStatus === 'published' && !verifiedAt) {
          throw new Error('Alat AI wajib memiliki tanggal verifikasi (last_verified_at) sebelum terbit')
        }
        if (verifiedAt) {
          data.next_review_at = addDaysIso(verifiedAt, 60)
        }
      }),
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'excerpt', type: 'textarea', required: true },
        { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
        { name: 'official_url', type: 'text', required: true },
        { name: 'pricing_summary', type: 'text', required: true },
        { name: 'free_tier_details', type: 'textarea', required: true },
        { name: 'last_verified_at', type: 'date' },
        { name: 'next_review_at', type: 'date' },
        {
          name: 'status',
          type: 'select',
          options: ['draft', 'review', 'published', 'archived'],
          defaultValue: 'draft',
          required: true,
        },
        { name: 'author', type: 'relationship', relationTo: 'users' },
        { name: 'published_at', type: 'date' },
      ],
    },
    {
      slug: 'slug-redirects',
      access: {
        read: () => true,
        create: isAdmin,
        update: isAdmin,
        delete: isAdmin,
      },
      fields: [
        { name: 'from_path', type: 'text', required: true },
        { name: 'to_path', type: 'text', required: true },
        { name: 'status_code', type: 'number', defaultValue: 301, required: true },
      ],
    },
    {
      slug: 'audit-log',
      access: {
        read: isAdmin,
        create: () => false,
        update: () => false,
        delete: () => false,
      },
      fields: [
        { name: 'action', type: 'text', required: true },
        { name: 'entity_type', type: 'text', required: true },
        { name: 'entity_id', type: 'text' },
        { name: 'actor', type: 'relationship', relationTo: 'users' },
        { name: 'diff_summary', type: 'text' },
      ],
    },
  ],
  globals: [
    {
      slug: 'site-settings',
      access: {
        read: isAdmin,
        update: isAdmin,
      },
      hooks: {
        afterChange: [
          async ({ doc, previousDoc, req }) => {
            if (previousDoc && previousDoc.adsense_enabled !== doc.adsense_enabled) {
              await req.payload.create({
                collection: 'audit-log',
                data: {
                  action: 'update',
                  entity_type: 'site-settings',
                  entity_id: 'site-settings',
                  actor: req.user?.id ?? null,
                  diff_summary: `adsense_enabled=${String(doc.adsense_enabled)}`,
                },
                overrideAccess: true,
                req,
              })
            }
            return doc
          },
        ],
      },
      fields: [
        { name: 'adsense_enabled', type: 'checkbox', defaultValue: false },
        { name: 'adsense_npa_mode', type: 'checkbox', defaultValue: true },
        { name: 'site_name', type: 'text', defaultValue: 'RuangAI' },
      ],
    },
  ],
})

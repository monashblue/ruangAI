import {
  type BaseDatabaseAdapter,
  createDatabaseAdapter,
  type PaginatedDocs,
  type Payload,
  type Where,
} from 'payload'

type Doc = Record<string, unknown> & { id: number; createdAt?: string; updatedAt?: string }

function getByPath(obj: unknown, path: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined
  const parts = path.split('.')
  let cur: unknown = obj
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string, unknown>)[p]
  }
  return cur
}

function matchesWhere(doc: Record<string, unknown>, where?: Where): boolean {
  if (!where || Object.keys(where).length === 0) return true

  for (const [key, condition] of Object.entries(where)) {
    if (key === 'and' && Array.isArray(condition)) {
      if (!condition.every((sub) => matchesWhere(doc, sub as Where))) return false
      continue
    }
    if (key === 'or' && Array.isArray(condition)) {
      if (!condition.some((sub) => matchesWhere(doc, sub as Where))) return false
      continue
    }
    if (!condition || typeof condition !== 'object') continue

    const val = getByPath(doc, key)
    const ops = condition as Record<string, unknown>

    if ('equals' in ops) {
      if (val !== ops.equals) return false
    }
    if ('not_equals' in ops) {
      if (val === ops.not_equals) return false
    }
    if ('in' in ops && Array.isArray(ops.in)) {
      if (!ops.in.includes(val)) return false
    }
    if ('not_in' in ops && Array.isArray(ops.not_in)) {
      if (ops.not_in.includes(val)) return false
    }
    if ('exists' in ops) {
      const exists = val !== undefined && val !== null && val !== ''
      if (Boolean(ops.exists) !== exists) return false
    }
    if ('contains' in ops) {
      if (typeof val !== 'string' || !val.toLowerCase().includes(String(ops.contains ?? '').toLowerCase())) {
        return false
      }
    }
    if ('like' in ops) {
      const needle = String(ops.like ?? '')
        .toLowerCase()
        .replace(/%/g, '')
      if (typeof val !== 'string' || !val.toLowerCase().includes(needle)) {
        return false
      }
    }
    if ('greater_than' in ops) {
      if (!(Number(val) > Number(ops.greater_than) || String(val) > String(ops.greater_than))) return false
    }
    if ('greater_than_equal' in ops) {
      if (!(Number(val) >= Number(ops.greater_than_equal) || String(val) >= String(ops.greater_than_equal))) {
        return false
      }
    }
    if ('less_than' in ops) {
      if (!(Number(val) < Number(ops.less_than) || String(val) < String(ops.less_than))) return false
    }
    if ('less_than_equal' in ops) {
      if (!(Number(val) <= Number(ops.less_than_equal) || String(val) <= String(ops.less_than_equal))) {
        return false
      }
    }
  }
  return true
}

function sortDocs<T extends Record<string, unknown>>(docs: T[], sort?: string | string[]): T[] {
  if (!sort) return docs
  const fields = Array.isArray(sort) ? sort : [sort]
  const copy = [...docs]
  copy.sort((a, b) => {
    for (const raw of fields) {
      const desc = raw.startsWith('-')
      const key = desc ? raw.slice(1) : raw
      const va = getByPath(a, key)
      const vb = getByPath(b, key)
      if (va === vb) continue
      if (va == null) return desc ? 1 : -1
      if (vb == null) return desc ? -1 : 1
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true })
      if (cmp !== 0) return desc ? -cmp : cmp
    }
    return 0
  })
  return copy
}

function applyUpdateOperators(existing: Doc, rawData: Record<string, unknown>): Doc {
  const next: Doc = { ...structuredClone(existing) }
  const data = structuredClone(rawData)
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && '$inc' in v) {
      const delta = Number((v as { $inc: unknown }).$inc) || 0
      const prev = typeof existing[k] === 'number' ? (existing[k] as number) : 0
      next[k] = prev + delta
    } else {
      next[k] = v
    }
  }
  next.id = existing.id
  next.updatedAt = new Date().toISOString()
  return next
}

function paginate<T>(docs: T[], limit?: number, page?: number, pagination = true): PaginatedDocs<T> {
  const totalDocs = docs.length
  if (pagination === false || limit === 0) {
    return {
      docs: docs.map((d) => structuredClone(d)),
      hasNextPage: false,
      hasPrevPage: false,
      limit: totalDocs || 10,
      nextPage: null,
      page: 1,
      pagingCounter: 1,
      prevPage: null,
      totalDocs,
      totalPages: 1,
    }
  }
  const lim = limit && limit > 0 ? limit : 10
  const pg = page && page > 0 ? page : 1
  const totalPages = Math.max(1, Math.ceil(totalDocs / lim))
  const start = (pg - 1) * lim
  const sliced = docs.slice(start, start + lim).map((d) => structuredClone(d))
  return {
    docs: sliced,
    hasNextPage: pg < totalPages,
    hasPrevPage: pg > 1,
    limit: lim,
    nextPage: pg < totalPages ? pg + 1 : null,
    page: pg,
    pagingCounter: start + 1,
    prevPage: pg > 1 ? pg - 1 : null,
    totalDocs,
    totalPages,
  }
}

export function memoryDbAdapter() {
  const globalStoreKey = '__ruangai_memory_db__'
  const g = globalThis as unknown as Record<
    string,
    {
      collections: Map<string, Doc[]>
      globals: Map<string, Record<string, unknown>>
      versions: Map<string, Array<Record<string, unknown>>>
      globalVersions: Map<string, Array<Record<string, unknown>>>
      counters: Map<string, number>
    }
  >

  if (!g[globalStoreKey]) {
    g[globalStoreKey] = {
      collections: new Map(),
      globals: new Map(),
      versions: new Map(),
      globalVersions: new Map(),
      counters: new Map(),
    }
  }

  const store = g[globalStoreKey]
  const getCollection = (slug: string): Doc[] => {
    let list = store.collections.get(slug)
    if (!list) {
      list = []
      store.collections.set(slug, list)
    }
    return list
  }
  const nextId = (slug: string): number => {
    const cur = (store.counters.get(slug) ?? 0) + 1
    store.counters.set(slug, cur)
    return cur
  }

  return {
    name: 'memory',
    allowIDOnCreate: true,
    defaultIDType: 'number' as const,
    init: ({ payload }: { payload: Payload }): BaseDatabaseAdapter =>
      createDatabaseAdapter({
        name: 'memory',
        packageName: 'ruangai-memory-adapter',
        defaultIDType: 'number',
        allowIDOnCreate: true,
        payload,
        migrationDir: 'src/migrations',
        beginTransaction: async () => null,
        commitTransaction: async () => {},
        rollbackTransaction: async () => {},
        connect: async () => {},
        destroy: async () => {},
        init: async () => {},
        count: async ({ collection, where }) => {
          const docs = getCollection(collection).filter((d) => matchesWhere(d, where))
          return { totalDocs: docs.length }
        },
        find: async ({ collection, limit, page, pagination, sort, where }) => {
          const matched = getCollection(collection).filter((d) => matchesWhere(d, where))
          const sorted = sortDocs(matched, sort)
          return paginate(sorted, limit, page, pagination) as PaginatedDocs<any>
        },
        findOne: async ({ collection, where }) => {
          const doc = getCollection(collection).find((d) => matchesWhere(d, where))
          return (doc ? structuredClone(doc) : null) as any
        },
        findDistinct: async ({ collection, field, limit, page, sort, where }) => {
          const matched = sortDocs(
            getCollection(collection).filter((d) => matchesWhere(d, where)),
            sort,
          )
          const seen = new Set<unknown>()
          const values: Array<Record<string, unknown>> = []
          for (const d of matched) {
            const v = getByPath(d, field)
            if (!seen.has(v)) {
              seen.add(v)
              values.push({ [field]: v })
            }
          }
          const paged = paginate(values, limit, page, true)
          return {
            hasNextPage: paged.hasNextPage,
            hasPrevPage: paged.hasPrevPage,
            limit: paged.limit,
            nextPage: paged.nextPage,
            page: paged.page ?? 1,
            pagingCounter: paged.pagingCounter,
            prevPage: paged.prevPage,
            totalDocs: paged.totalDocs,
            totalPages: paged.totalPages,
            values: paged.docs,
          }
        },
        create: async ({ collection, customID, data }) => {
          const list = getCollection(collection)
          const now = new Date().toISOString()
          const id = customID !== undefined ? Number(customID) : nextId(collection)
          const doc: Doc = {
            ...structuredClone(data),
            id,
            createdAt: (data.createdAt as string) || now,
            updatedAt: (data.updatedAt as string) || now,
          }
          list.push(doc)
          return structuredClone(doc)
        },
        updateOne: async ({ collection, data, id, where }) => {
          const list = getCollection(collection)
          const idx = list.findIndex((d) => (id !== undefined ? d.id === Number(id) : matchesWhere(d, where)))
          if (idx < 0) return null as unknown as Doc
          const updated = applyUpdateOperators(list[idx], data)
          list[idx] = updated
          return structuredClone(updated)
        },
        updateMany: async ({ collection, data, where }) => {
          const list = getCollection(collection)
          const updatedDocs: Doc[] = []
          for (let i = 0; i < list.length; i++) {
            if (matchesWhere(list[i], where)) {
              const updated = applyUpdateOperators(list[i], data)
              list[i] = updated
              updatedDocs.push(structuredClone(updated))
            }
          }
          return updatedDocs
        },
        upsert: async ({ collection, data, where }) => {
          const list = getCollection(collection)
          const idx = list.findIndex((d) => matchesWhere(d, where))
          if (idx >= 0) {
            const updated = applyUpdateOperators(list[idx], data)
            list[idx] = updated
            return structuredClone(updated)
          }
          const now = new Date().toISOString()
          const doc: Doc = {
            ...structuredClone(data),
            id: nextId(collection),
            createdAt: now,
            updatedAt: now,
          }
          list.push(doc)
          return structuredClone(doc)
        },
        deleteOne: async ({ collection, where }) => {
          const list = getCollection(collection)
          const idx = list.findIndex((d) => matchesWhere(d, where))
          if (idx < 0) return null as unknown as Doc
          const [removed] = list.splice(idx, 1)
          return structuredClone(removed)
        },
        deleteMany: async ({ collection, where }) => {
          const list = getCollection(collection)
          const kept = list.filter((d) => !matchesWhere(d, where))
          store.collections.set(collection, kept)
        },
        queryDrafts: async ({ collection, limit, page, pagination, sort, where }) => {
          const matched = getCollection(collection).filter((d) => matchesWhere(d, where))
          const sorted = sortDocs(matched, sort)
          return paginate(sorted, limit, page, pagination) as PaginatedDocs<any>
        },
        findGlobal: async ({ slug }) => {
          const existing = store.globals.get(slug)
          return (existing ? structuredClone(existing) : {}) as any
        },
        createGlobal: async ({ data, slug }) => {
          const now = new Date().toISOString()
          const doc = { ...structuredClone(data), id: 1, createdAt: now, updatedAt: now }
          store.globals.set(slug, doc)
          return structuredClone(doc) as any
        },
        updateGlobal: async ({ data, slug }) => {
          const existing = store.globals.get(slug) || { id: 1, createdAt: new Date().toISOString() }
          const updated = { ...existing, ...structuredClone(data), updatedAt: new Date().toISOString() }
          store.globals.set(slug, updated)
          return structuredClone(updated) as any
        },
        countVersions: async ({ collection, where }) => {
          const list = store.versions.get(collection) ?? []
          return { totalDocs: list.filter((v) => matchesWhere(v, where)).length }
        },
        findVersions: async ({ collection, limit, page, pagination, sort, where }) => {
          const list = (store.versions.get(collection) ?? []).filter((v) => matchesWhere(v, where))
          return paginate(sortDocs(list, sort), limit, page, pagination) as any
        },
        createVersion: async ({
          collectionSlug,
          createdAt,
          parent,
          publishedLocale,
          updatedAt,
          versionData,
        }) => {
          const list = store.versions.get(collectionSlug) ?? []
          const v = {
            id: nextId(`__ver_${collectionSlug}`),
            parent,
            publishedLocale,
            createdAt,
            updatedAt,
            version: structuredClone(versionData),
            latest: true,
          }
          list.push(v)
          store.versions.set(collectionSlug, list)
          return structuredClone(v) as any
        },
        updateVersion: async ({ collection, id, versionData, where }) => {
          const list = store.versions.get(collection) ?? []
          const idx = list.findIndex((v) => (id !== undefined ? v.id === Number(id) : matchesWhere(v, where)))
          if (idx < 0) return null as any
          list[idx] = { ...list[idx], ...versionData }
          return structuredClone(list[idx]) as any
        },
        deleteVersions: async ({ collection, where }) => {
          if (!collection) return
          const list = store.versions.get(collection) ?? []
          store.versions.set(
            collection,
            list.filter((v) => !matchesWhere(v, where)),
          )
        },
        countGlobalVersions: async ({ global, where }) => {
          const list = store.globalVersions.get(global) ?? []
          return { totalDocs: list.filter((v) => matchesWhere(v, where)).length }
        },
        findGlobalVersions: async ({ global, limit, page, pagination, sort, where }) => {
          const list = (store.globalVersions.get(global) ?? []).filter((v) => matchesWhere(v, where))
          return paginate(sortDocs(list, sort), limit, page, pagination) as any
        },
        createGlobalVersion: async ({ createdAt, globalSlug, publishedLocale, updatedAt, versionData }) => {
          const list = store.globalVersions.get(globalSlug) ?? []
          const v = {
            id: nextId(`__gver_${globalSlug}`),
            publishedLocale,
            createdAt,
            updatedAt,
            version: structuredClone(versionData),
            latest: true,
          }
          list.push(v)
          store.globalVersions.set(globalSlug, list)
          return structuredClone(v) as any
        },
        updateGlobalVersion: async ({ global, id, versionData, where }) => {
          const list = store.globalVersions.get(global) ?? []
          const idx = list.findIndex((v) => (id !== undefined ? v.id === Number(id) : matchesWhere(v, where)))
          if (idx < 0) return null as any
          list[idx] = { ...list[idx], ...versionData }
          return structuredClone(list[idx]) as any
        },
      }),
  }
}

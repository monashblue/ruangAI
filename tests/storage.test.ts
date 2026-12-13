import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CreateBucketCommand, GetObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3'
import S3rver from 's3rver'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { publish } from '../src/lib/storage/pipeline'

let srv: InstanceType<typeof S3rver>
let s3: S3Client

beforeAll(async () => {
  srv = new S3rver({
    port: 4599,
    silent: true,
    directory: mkdtempSync(join(tmpdir(), 's3-')),
    configureBuckets: [{ name: 'uji', configs: [] }],
  })
  await srv.run()
  s3 = new S3Client({
    region: 'us-east-1',
    endpoint: 'http://localhost:4599',
    forcePathStyle: true,
    credentials: { accessKeyId: 'S3RVER', secretAccessKey: 'S3RVER' },
  })
})
afterAll(() => srv.close())

it('file lewat karantina lalu pindah ke prefix publik; karantina kosong sesudahnya', async () => {
  const key = await publish(s3, 'uji', 'Soal Ujian (1).docx', Buffer.from('isi'))
  expect(key).toMatch(/^files\/[0-9a-f-]+\.docx$/)
  const keys = async (p: string) =>
    ((await s3.send(new ListObjectsV2Command({ Bucket: 'uji', Prefix: p }))).Contents ?? []).map((o) => o.Key)
  expect(await keys('quarantine/')).toHaveLength(0)
  expect(await keys('files/')).toEqual([key])
  const o = await s3.send(new GetObjectCommand({ Bucket: 'uji', Key: key }))
  expect(o.ContentDisposition).toBe('attachment; filename="Soal_Ujian__1_.docx"')
  expect(await o.Body?.transformToString()).toBe('isi')
})

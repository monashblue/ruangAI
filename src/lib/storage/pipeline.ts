import { createHash, randomUUID } from 'node:crypto'
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, type S3Client } from '@aws-sdk/client-s3'
import JSZip from 'jszip'
import { PDFDocument } from 'pdf-lib'

const ALLOWED_EXTENSIONS = new Set(['.docx', '.pdf', '.zip', '.txt', '.png', '.jpg', '.jpeg', '.webp'])
const EXECUTABLE_EXTENSIONS = ['.exe', '.bat', '.cmd', '.sh', '.msi', '.dll', '.com', '.scr', '.ps1']

export function sha256(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex')
}

function getExt(filename: string): string {
  const dot = filename.lastIndexOf('.')
  return dot >= 0 ? filename.slice(dot).toLowerCase() : ''
}

function sanitizeFilename(filename: string): string {
  const dot = filename.lastIndexOf('.')
  const base = dot >= 0 ? filename.slice(0, dot) : filename
  const ext = dot >= 0 ? filename.slice(dot) : ''
  const cleanBase = base.replace(/[^A-Za-z0-9._-]/g, '_')
  return `${cleanBase}${ext}`
}

export async function validateAndClean(filename: string, buf: Buffer): Promise<Buffer> {
  const ext = getExt(filename)
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Format file tidak diizinkan: ${ext || 'tanpa ekstensi'}`)
  }

  if (ext === '.docx' || ext === '.zip') {
    let zip: JSZip
    try {
      zip = await JSZip.loadAsync(buf)
    } catch {
      throw new Error('File bukan arsip ZIP yang valid')
    }

    const names = Object.keys(zip.files)
    for (const name of names) {
      const lower = name.toLowerCase()
      if (lower.includes('vbaproject.bin') || lower.endsWith('.bin')) {
        throw new Error('File mengandung makro yang dilarang')
      }
      if (EXECUTABLE_EXTENSIONS.some((e) => lower.endsWith(e))) {
        throw new Error('Arsip mengandung file eksekutabel yang dilarang')
      }
      const entry = zip.files[name]
      if (!entry.dir) {
        const entryBuf = await entry.async('nodebuffer')
        if (entryBuf.length >= 2 && entryBuf[0] === 0x4d && entryBuf[1] === 0x5a) {
          throw new Error('Arsip mengandung file eksekutabel yang dilarang')
        }
      }
    }

    if (ext === '.docx') {
      for (const name of names) {
        if (name.startsWith('docProps/thumbnail.')) {
          zip.remove(name)
        }
      }
      const coreFile = zip.file('docProps/core.xml')
      if (coreFile) {
        const coreXml = await coreFile.async('string')
        const cleanedCore = coreXml
          .replace(/<dc:creator>[\s\S]*?<\/dc:creator>/gi, '<dc:creator></dc:creator>')
          .replace(
            /<cp:lastModifiedBy>[\s\S]*?<\/cp:lastModifiedBy>/gi,
            '<cp:lastModifiedBy></cp:lastModifiedBy>',
          )
        zip.file('docProps/core.xml', cleanedCore)
      }
      const appFile = zip.file('docProps/app.xml')
      if (appFile) {
        const appXml = await appFile.async('string')
        const cleanedApp = appXml.replace(/<Company>[\s\S]*?<\/Company>/gi, '<Company></Company>')
        zip.file('docProps/app.xml', cleanedApp)
      }
      return zip.generateAsync({ type: 'nodebuffer' })
    }

    return buf
  }

  if (ext === '.pdf') {
    const pdf = await PDFDocument.load(buf)
    pdf.setAuthor('')
    pdf.setCreator('')
    pdf.setProducer('')
    pdf.setSubject('')
    const saved = await pdf.save()
    return Buffer.from(saved)
  }

  return buf
}

export async function publish(s3: S3Client, bucket: string, filename: string, buf: Buffer): Promise<string> {
  const ext = getExt(filename)
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Format file tidak diizinkan: ${ext}`)
  }
  const id = randomUUID()
  const quarantineKey = `quarantine/${id}${ext}`
  const publicKey = `files/${id}${ext}`
  const safeName = sanitizeFilename(filename)

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: quarantineKey,
      Body: buf,
    }),
  )

  const quarantined = await s3.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: quarantineKey,
    }),
  )
  const bodyBytes = await quarantined.Body?.transformToByteArray()
  const finalBuf = bodyBytes ? Buffer.from(bodyBytes) : buf

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: publicKey,
      Body: finalBuf,
      ContentDisposition: `attachment; filename="${safeName}"`,
    }),
  )

  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: quarantineKey,
    }),
  )

  return publicKey
}

import 'server-only'
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const bucket = process.env.AWS_BUCKET_NAME
const region = process.env.AWS_REGION
const local = process.env.UPLOAD_DRIVER === 'local'
const root = join(process.cwd(), '.local-uploads')
const storage = new S3Client({ region })
const generated = /^(files|upload)\/[0-9a-f-]{36}(?:\.(?:jpeg|png|gif|webp))?$/

function object(Key: string) {
  if (!bucket || !region || process.env.UPLOAD_DRIVER !== 's3') throw new Error('Upload storage unavailable')
  return { Bucket: bucket, Key }
}

export async function saveObject(key: string, data: Buffer, type: string) {
  if (!generated.test(key)) throw new Error('Invalid key')
  if (local) {
    await mkdir(join(root, key.split('/')[0]), { recursive: true, mode: 0o700 })
    await writeFile(join(root, key), data, { flag: 'wx', mode: 0o600 })
  } else {
    await storage.send(new PutObjectCommand({ ...object(key), Body: data, ContentType: type }))
  }
}

export async function removeObject(key: string) {
  // Addresses saved by old clients may be forged. Never delete these.
  if (!generated.test(key) || !key.startsWith('files/')) return
  try {
    if (local) await unlink(join(root, key))
    else await storage.send(new DeleteObjectCommand(object(key)))
  } catch {
    console.error('첨부파일 정리 실패', key)
  }
}

export async function loadObject(key: string) {
  if (!generated.test(key)) {
    const url = new URL(key)
    const hosts = ['s3.' + region, 's3', 's3-' + region].map(h => bucket + '.' + h + '.amazonaws.com')
    if (!bucket || !region || url.port || url.username || url.password || url.protocol !== 'https:' || !hosts.includes(url.hostname) ||
        !url.pathname.startsWith('/files/')) throw new Error('Invalid address')
    key = decodeURIComponent(url.pathname.slice(1))
    if (local) return new URL(url.origin + url.pathname)
  }
  if (local) return new Uint8Array(await readFile(join(root, key)))
  const result = await storage.send(new GetObjectCommand(object(key)))
  if (!result.Body) throw new Error('No data')
  return result.Body.transformToWebStream()
}

export async function boundedBody(request: Request, limit: number) {
  if (!request.body || Number(request.headers.get('content-length')) > limit) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return new Response(new Uint8Array(Buffer.concat(chunks)), { headers: request.headers })
}

export async function readImage(file: FormDataEntryValue | null, limit: number, formats: string[]) {
  if (!file || typeof file === 'string' || !file.size || file.size > limit) return null
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24000000, animated: true, failOn: 'error' })
    const { format } = await image.metadata()
    if (!format || !formats.includes(format)) return null
    const content = await image.autoOrient().toBuffer()
    if (content.length > limit) return null
    return { content, content_type: 'image/' + format, format }
  } catch {
    return null
  }
}

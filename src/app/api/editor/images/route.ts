import { isId, requireUser } from '@/services/access'
import { boundedBody, readImage, saveObject, loadObject } from '@/services/uploads'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { getBoardPermissions } from '@/services/grades'
import prisma from '@/libs/prisma'

async function mayUpload(scope: string | null, grade: number) {
  if (scope === 'modal') return grade === 1
  if (scope === 'qna') return (await getQnaAccess(grade)).write
  const board_id = Number(scope)
  if (!isId(board_id)) return false
  const board = await prisma.board.findUnique({ where: { board_id } })
  return board && (await getBoardPermissions(grade)).canWrite(board)
}

export async function POST(request: Request) {
  const user = await requireUser('member')
  if (user instanceof Response) return user
  if (!await mayUpload(new URL(request.url).searchParams.get('scope'), user.grade_id)) {
    return new Response(null, { status: 403 })
  }
  const limit = 5 * 1024 * 1024
  const body = await boundedBody(request, limit + 16384)
  if (!body) return new Response(null, { status: 413 })
  const form = await body.formData().catch(() => null)
  const image = await readImage(form?.get('image') ?? null, limit, ['jpeg', 'png', 'webp', 'gif'])
  if (!image) return new Response(null, { status: 400 })
  const name = crypto.randomUUID() + '.' + image.format
  await saveObject('upload/' + name, image.content, image.content_type)
  return Response.json({ url: '/api/editor/images?name=' + name })
}

export async function GET(request: Request) {
  const user = await requireUser('member')
  if (user instanceof Response) return user
  const name = new URL(request.url).searchParams.get('name')
  const format = name?.match(/^[0-9a-f-]{36}\.(jpeg|png|webp|gif)$/)?.[1]
  if (!format) return new Response(null, { status: 404 })
  const data = await loadObject('upload/' + name).catch(() => null)
  if (!data || data instanceof URL) return new Response(null, { status: 404 })
  return new Response(data, { headers: {
    'Content-Type': 'image/' + format,
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  } })
}

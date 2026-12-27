import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import { isId, requireUser } from '@/services/access'
import { getBoardPermissions } from '@/services/grades'
import { cleanContents, validTitle } from '@/services/richText'
import { boundedBody, saveObject, removeObject } from '@/services/uploads'

const maxBytes = 20 * 1024 * 1024
const invalid = () => new Response(null, { status: 400 })

async function parsePost(request: Request) {
  const body = await boundedBody(request, maxBytes + 128 * 1024)
  if (!body) return null
  if (request.headers.get('content-type')?.startsWith('multipart/form-data')) {
    const form = await body.formData()
    const files = form.getAll('files')
    if (files.length > 10 || !files.every(f => typeof f !== 'string')) return null
    return { fields: JSON.parse(String(form.get('payload'))), files }
  }
  return { fields: await body.json(), files: [] }
}

const signatures: Record<string, number[]> = {
  pdf: [37, 80, 68, 70, 45], png: [137, 80, 78, 71, 13, 10, 26, 10],
  jpg: [255, 216, 255], jpeg: [255, 216, 255], gif: [71, 73, 70, 56],
  hwp: [208, 207, 17, 224, 161, 177, 26, 225],
  hwpx: [80, 75, 3, 4], docx: [80, 75, 3, 4], pptx: [80, 75, 3, 4],
  xlsx: [80, 75, 3, 4], zip: [80, 75, 3, 4],
}

async function validFiles(files: File[]) {
  if (files.reduce((n, file) => n + file.size, 0) > maxBytes) return false
  for (const file of files) {
    if (!file.size || file.name.length > 100 || /[/\\\x00-\x1f]/.test(file.name)) return false
    const ext = file.name.toLowerCase().split('.').pop()!
    if (!Object.hasOwn(signatures, ext)) return false
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
    if (!signatures[ext].every((b, i) => bytes[i] === b)) return false
  }
  return true
}

export async function savePost(request: Request, editing: boolean) {
  const user = await requireUser('member')
  if (user instanceof Response) return user
  const input = await parsePost(request).catch(() => null)
  if (!input?.fields) return invalid()
  const { board_id, post_id, post_title, deleteIds = [] } = input.fields
  const post_contents = cleanContents(input.fields.post_contents)
  if (!isId(board_id) || (editing && !isId(post_id)) || !validTitle(post_title) || !post_contents ||
      !Array.isArray(deleteIds) || !deleteIds.every(isId) || deleteIds.length > 100 ||
      (!editing && deleteIds.length) || !await validFiles(input.files)) return invalid()

  const owner = { user_id: user.user_id, makeup_confirmed: false }
  const original = editing ? await prisma.post.findUnique({
    where: { post_id, ...owner },
    select: { board: true, file: { where: { file_id: { in: deleteIds } } } },
  }) : null
  if (editing && !original) return new Response(null, { status: 404 })
  if (original && original.file.length !== deleteIds.length) return invalid()
  const board = await prisma.board.findUnique({ where: { board_id } })
  const permissions = await getBoardPermissions(user.grade_id)
  if (!board || !permissions.canWrite(board) || (original && (!permissions.canWrite(original.board) ||
      (original.board.board_id !== board_id && (board.makeup_type || original.board.makeup_type))))) {
    return new Response(null, { status: 403 })
  }

  const uploaded: { file_name: string; file_addr: string }[] = []
  const data = { board_id, post_title, post_contents }
  const select = { post_id: true, board_id: true }
  let result
  try {
    for (const file of input.files) {
      const key = 'files/' + crypto.randomUUID()
      await saveObject(key, Buffer.from(await file.arrayBuffer()), 'application/octet-stream')
      uploaded.push({ file_name: file.name, file_addr: key })
    }
    // Nested writes commit the post, new attachments and removals together.
    result = original ? await prisma.post.update({
      where: { post_id, ...owner, board_id: original.board.board_id },
      data: { ...data, post_update_time: new Date(), file: {
        create: uploaded, delete: original.file.map(({ file_id }) => ({ file_id })),
      } }, select,
    }) : await prisma.post.create({
      data: { ...data, user_id: user.user_id, post_upload_time: new Date(), file: { create: uploaded } }, select,
    })
  } catch (error) {
    await Promise.all(uploaded.map(f => removeObject(f.file_addr)))
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return new Response(null, { status: 409 })
    }
    return new Response(null, { status: 500 })
  }
  await Promise.all((original?.file ?? []).map(f => removeObject(f.file_addr)))
  return Response.json(result)
}

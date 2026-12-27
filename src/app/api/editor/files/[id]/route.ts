import { isId, requireUser } from '@/services/access'
import { loadObject } from '@/services/uploads'
import { getBoardPermissions } from '@/services/grades'
import { isStaff } from '@/services/gradeLabels'
import prisma from '@/libs/prisma'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await requireUser('member')
  if (actor instanceof Response) return actor
  const file_id = Number((await params).id)
  if (!isId(file_id)) return new Response(null, { status: 400 })
  const file = await prisma.file.findUnique({
    where: { file_id },
    include: { post: { select: { user_id: true, board: true } } },
  })
  if (!file?.post) return new Response(null, { status: 404 })
  const { board, user_id } = file.post
  const permissions = await getBoardPermissions(actor.grade_id)
  if (!permissions.allows(board.board_read_auth) ||
      (board.makeup_type && (user_id === '(알 수 없음)' || (!isStaff(actor.grade_id) && actor.user_id !== user_id)))) {
    return new Response(null, { status: 403 })
  }
  const data = await loadObject(file.file_addr).catch(() => null)
  if (!data) return new Response(null, { status: 404 })
  if (data instanceof URL) return Response.redirect(data, 302)
  return new Response(data, { headers: {
    'Content-Type': 'application/octet-stream',
    'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(file.file_name).replaceAll("'", "%27"),
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  } })
}

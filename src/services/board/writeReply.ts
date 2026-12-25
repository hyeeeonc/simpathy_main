import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getBoardPermissions } from '@/services/grades'

export async function writeReply(request: Request, nested = false) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })

  const { post_id, reply_content, origin_id } = await request.json().catch(() => null) ?? {}
  if (!Number.isSafeInteger(post_id) || post_id < 1 || typeof reply_content !== 'string' ||
      !reply_content.trim() || (nested && (!Number.isSafeInteger(origin_id) || origin_id < 1))) {
    return new Response(null, { status: 400 })
  }

  const permissions = await getBoardPermissions(user.grade_id)
  try {
    const status = await prisma.$transaction(async tx => {
      const post = await tx.post.findUnique({
        where: { post_id, board: { makeup_type: null }, user_id: { not: '(알 수 없음)' } },
        select: { board: { select: { comments_enabled: true, board_read_auth: true } } },
      })
      if (!post) return 404
      if (!post.board.comments_enabled || !permissions.allows(post.board.board_read_auth)) return 403
      if (nested) {
        const parent = await tx.reply.findUnique({
          where: { reply_id: origin_id, post_id, origin_id: null },
          select: { reply_id: true },
        })
        if (!parent) return 404
      }

      await tx.reply.create({
        data: {
          user_id: user.user_id, post_id, reply_content,
          origin_id: nested ? origin_id : null, reply_upload_time: new Date(),
        },
      })
      return 200
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
    return new Response(null, { status })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      return new Response(null, { status: 409 })
    }
    throw error
  }
}

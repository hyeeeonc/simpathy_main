import { getMembershipLevel } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { notifyQuestionAuthor } from '@/services/notifications/qna'

export async function writeQnaReply(request: Request, requireOrigin = false) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  if ((await getMembershipLevel(user.grade_id)) >= 6) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const { post_id, reply_content, origin_id } = body ?? {}
  if (
    !Number.isInteger(post_id) || post_id < 1 ||
    typeof reply_content !== 'string' || !reply_content.trim() ||
    (requireOrigin && (!Number.isInteger(origin_id) || origin_id < 1))
  ) {
    return new Response(null, { status: 400 })
  }

  const status = await prisma.$transaction(async tx => {
    const question = await tx.qnapost.findUnique({
      where: { post_id, ...activeQuestionWhere },
      select: { post_id: true, user_id: true, user: { select: { grade: { select: { grade_level: true } } } } },
    })
    if (!question) return 404

    if (requireOrigin) {
      const parent = await tx.qnareply.findUnique({
        where: { reply_id: origin_id, post_id },
        select: { reply_id: true },
      })
      if (!parent) return 404
    }

    await tx.qnareply.create({
      data: {
        user_id: user.user_id,
        post_id,
        reply_content,
        origin_id: requireOrigin ? origin_id : null,
        reply_upload_time: new Date(),
      },
    })

    if (user.grade_id <= 2) {
      await notifyQuestionAuthor(tx, question, user.user_id, 'QNA_REPLY')
    }
    return 200
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

  return new Response(null, { status })
}

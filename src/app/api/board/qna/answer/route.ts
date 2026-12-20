import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { notifyQuestionAuthor } from '@/services/notifications/qna'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || user.grade_id > 2) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isInteger(post_id) || post_id < 1) {
    return new Response(null, { status: 400 })
  }

  const status = await prisma.$transaction(async tx => {
    const question = await tx.qnapost.findUnique({
      where: { post_id, ...activeQuestionWhere },
      select: { post_id: true, user_id: true, user: { select: { grade: { select: { grade_level: true } } } } },
    })
    if (!question) return 404

    const { count } = await tx.qnapost.updateMany({
      where: { post_id, ...activeQuestionWhere, post_isAnswered: { not: 1 } },
      data: { post_isAnswered: 1, reserve_user_id: null },
    })
    if (count) {
      await notifyQuestionAuthor(tx, question, user.user_id, 'QNA_ANSWERED')
    }
    return 200
  })

  return new Response(null, { status })
}

import { isStaff } from '@/services/gradeLabels'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { notifyAnswerCompleted } from '@/services/notifications/qna'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || !isStaff(user.grade_id) || !(await getQnaAccess(user.grade_id)).write) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isInteger(post_id) || post_id < 1) {
    return new Response(null, { status: 400 })
  }

  const status = await prisma.$transaction(async tx => {
    const question = await tx.qnapost.findUnique({
      where: { post_id, ...activeQuestionWhere },
      select: { post_id: true, user_id: true, user: { select: { grade_id: true } } },
    })
    if (!question) return 404

    const { count } = await tx.qnapost.updateMany({
      where: { post_id, ...activeQuestionWhere, post_isAnswered: { not: 1 } },
      data: { post_isAnswered: 1, reserve_user_id: null },
    })
    if (count) {
      await notifyAnswerCompleted(tx, question, user.user_id)
    }
    return 200
  })

  return new Response(null, { status })
}

import { getMembershipLevel } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || (await getMembershipLevel(user.grade_id)) >= 6) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isInteger(post_id) || post_id < 1) {
    return new Response(null, { status: 400 })
  }

  const status = await prisma.$transaction(async tx => {
    const question = await tx.qnapost.findUnique({
      where: { post_id, ...activeQuestionWhere },
      select: { user_id: true },
    })
    if (!question) return 404
    if (question.user_id !== user.user_id) return 403

    const { count } = await tx.qnapost.updateMany({
      where: { post_id, is_archived: false, user_id: user.user_id, post_isAnswered: 1 },
      data: { post_isAnswered: 2 },
    })
    if (!count) return 200

    const commenters = await tx.qnareply.groupBy({
      by: ['user_id'],
      where: { post_id, user_id: { not: null, notIn: [user.user_id, '(알 수 없음)'] } },
    })
    const recipients = commenters.flatMap(({ user_id }) => user_id ? [{
      recipient_id: user_id,
      kind: 'QNA_REOPENED' as const,
      qna_post_id: post_id,
    }] : [])
    if (recipients.length) await tx.notification.createMany({ data: recipients })
    return 200
  })

  return new Response(null, { status })
}

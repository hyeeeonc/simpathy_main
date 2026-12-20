import type { Prisma } from '@prisma/client'

interface QuestionAuthor {
  post_id: number
  user_id: string
  user: { grade: { grade_level: number } }
}

export async function notifyQuestionAuthor(
  tx: Prisma.TransactionClient,
  question: QuestionAuthor,
  actorId: string,
  kind: 'QNA_REPLY' | 'QNA_ANSWERED',
) {
  const { user_id, user, post_id } = question
  if (user_id === actorId || user_id === '(알 수 없음)' ||
      user.grade.grade_level < 3 || user.grade.grade_level >= 6) return

  await tx.notification.create({
    data: { recipient_id: user_id, kind, qna_post_id: post_id },
  })
}

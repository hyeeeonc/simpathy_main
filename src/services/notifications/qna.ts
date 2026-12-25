import { isStaff } from '@/services/gradeLabels'
import type { Prisma } from '@prisma/client'

interface QuestionAuthor {
  post_id: number
  user_id: string
  user: { grade_id: number }
}

export async function notifyAnswerCompleted(
  tx: Prisma.TransactionClient,
  question: QuestionAuthor,
  actorId: string,
) {
  const { user_id, user, post_id } = question
  if (user_id === actorId || user_id === '(알 수 없음)' || isStaff(user.grade_id)) return

  await tx.notification.create({
    data: { recipient_id: user_id, kind: 'QNA_ANSWERED', qna_post_id: post_id },
  })
}

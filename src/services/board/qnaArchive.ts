import type { Prisma } from '@prisma/client'

const unknownUser = '(알 수 없음)'

export const activeQuestionWhere = {
  is_archived: false,
  user_id: { not: unknownUser },
} satisfies Prisma.qnapostWhereInput

export const archivedQuestionWhere = {
  OR: [{ is_archived: true }, { user_id: unknownUser }],
} satisfies Prisma.qnapostWhereInput

export function isArchivedQuestion(question: { is_archived: boolean; user_id: string }) {
  return question.is_archived || question.user_id === unknownUser
}

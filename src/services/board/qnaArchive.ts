import { isStaff } from '@/services/gradeLabels'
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

export const questionListFields = {
  post_id: true, post_title: true, post_qnatype: true, post_qnatarget: true,
  post_isAnswered: true, post_upload_time: true, user_id: true, reserve_user_id: true,
} satisfies Prisma.qnapostSelect

// Staff can revisit their own archived answers without exposing archives in student histories.
export function replyHistory(viewer: { user_id: string; grade_id: number }, authorId: string) {
  const includeArchive = isStaff(viewer.grade_id) && viewer.user_id === authorId
  const questions = includeArchive ? {} : activeQuestionWhere
  return {
    replies: {
      user_id: authorId,
      qnapost: includeArchive ? { isNot: null } : activeQuestionWhere,
    } satisfies Prisma.qnareplyWhereInput,
    filterQuestions: {
      ...questions, qnareply: { some: { user_id: authorId } },
    } satisfies Prisma.qnapostWhereInput,
  }
}

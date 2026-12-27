import type { Prisma } from '@prisma/client'
import { readQnaFilters, type QnaSearchParams } from './qnaFilters'

export function getQnaSearchConditions(
  params: QnaSearchParams,
  includeReopened = false,
): Prisma.qnapostWhereInput {
  const { search, isAnswered, qnaType, qnaTarget } = readQnaFilters(params)
  return {
    post_isAnswered:
      isAnswered === '0' && includeReopened
        ? { in: [0, 2] }
        : isAnswered ? Number(isAnswered) : undefined,
    post_qnatype: qnaType || undefined,
    post_qnatarget: qnaTarget || undefined,
    ...(search.trim() && {
      OR: [
        { post_title: { contains: search.trim() } },
        { post_contents: { contains: search.trim() } },
        { qnareply: { some: { reply_content: { contains: search.trim() } } } },
      ],
    }),
  }
}

// Match only the selected author's own reply, not every sibling on that question.
export function getReplySearchConditions(params: QnaSearchParams): Prisma.qnareplyWhereInput {
  const text = typeof params.search === 'string' ? params.search.trim() : ''
  const qnapost = getQnaSearchConditions({ ...params, search: undefined })
  if (!text) return { qnapost }
  const match = { contains: text }
  return {
    qnapost,
    OR: [
      { reply_content: match },
      { qnapost: { post_title: match } },
      { qnapost: { post_contents: match } },
    ],
  }
}

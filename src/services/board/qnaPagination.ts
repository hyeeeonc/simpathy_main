import type { Prisma } from '@prisma/client'

type QnaSearchParams = Record<string, string | string[] | undefined>

export function getQnaSearchConditions(
  { search, isAnswered, qnaType, qnaTarget }: QnaSearchParams,
  includeReopened = false,
): Prisma.qnapostWhereInput {
  return {
    post_isAnswered:
      isAnswered === '0' && includeReopened
        ? { in: [0, 2] }
        : isAnswered === '0' || isAnswered === '1' || isAnswered === '2'
        ? Number(isAnswered)
        : undefined,
    post_qnatype:
      typeof qnaType === 'string' && qnaType.length > 0 && qnaType.length <= 50
        ? qnaType
        : undefined,
    post_qnatarget:
      typeof qnaTarget === 'string' &&
      ['기출문제', '강의', '기타', '교재(강의교재)', '교재(학습자료)'].includes(qnaTarget)
        ? qnaTarget
        : undefined,
    ...(typeof search === 'string' && search && {
      OR: [
        { post_title: { contains: search } },
        { post_contents: { contains: search } },
      ],
    }),
  }
}

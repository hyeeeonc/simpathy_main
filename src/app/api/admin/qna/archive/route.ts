import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user || user.grade_id !== 1) {
    return Response.json({ message: '운영자만 전체 질문을 보관할 수 있습니다.' }, { status: user ? 403 : 401 })
  }

  const body = await request.json().catch(() => null)
  const expectedCount: unknown = body?.expectedCount
  if (typeof expectedCount !== 'number' || !Number.isSafeInteger(expectedCount) || expectedCount < 1) {
    return Response.json({ message: '보관할 질문 수를 확인해 주세요.' }, { status: 400 })
  }

  try {
    const count = await prisma.$transaction(async tx => {
      const currentCount = await tx.qnapost.count({ where: activeQuestionWhere })
      if (currentCount !== expectedCount) return null

      const { count } = await tx.qnapost.updateMany({
        where: activeQuestionWhere,
        data: { is_archived: true, reserve_user_id: null },
      })
      return count
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    if (count !== null) return Response.json({ count })
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2034') throw error
  }

  return Response.json({ message: '대상 질문이 변경되었습니다. 새로 표시된 건수를 확인해 주세요.' }, { status: 409 })
}

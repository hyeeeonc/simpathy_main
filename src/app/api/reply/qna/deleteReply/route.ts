import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { activeQuestionWhere } from '@/services/board/qnaArchive'

export async function DELETE(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })

  const body = await request.json().catch(() => null)
  const reply_id = body?.reply_id
  if (!Number.isInteger(reply_id) || reply_id < 1) return new Response(null, { status: 400 })

  const { count } = await prisma.qnareply.deleteMany({
    where: {
      reply_id,
      qnapost: activeQuestionWhere,
      ...(user.grade_id === 1 ? {} : { user_id: user.user_id }),
    },
  })
  return new Response(null, { status: count ? 200 : 404 })
}

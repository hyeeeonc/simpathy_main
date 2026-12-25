import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (currentUser.grade_id !== 1) return new Response(null, { status: 403 })

  const { post_id, reply_id, reply_content } = await request.json()
  if (!Number.isInteger(post_id) || !Number.isInteger(reply_id) || typeof reply_content !== 'string') {
    return new Response(null, { status: 400 })
  }

  const { count } = await prisma.qnareply.updateMany({
    where: { post_id, reply_id, qnapost: activeQuestionWhere },
    data: { reply_content },
  })

  return new Response(null, { status: count ? 200 : 404 })
}

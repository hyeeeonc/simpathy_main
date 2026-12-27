import { readReply } from '@/services/board/replyInput'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (currentUser.grade_id !== 1) return new Response(null, { status: 403 })

  const input = await readReply(request, false, true)
  if (!input) return new Response(null, { status: 400 })
  const { post_id, reply_content, reply_id } = input

  const { count } = await prisma.qnareply.updateMany({
    where: { post_id, reply_id, qnapost: activeQuestionWhere },
    data: { reply_content },
  })

  return new Response(null, { status: count ? 200 : 404 })
}

import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { activeQuestionWhere } from '@/services/board/qnaArchive'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || user.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isInteger(post_id) || post_id < 1) return new Response(null, { status: 400 })

  const { count } = await prisma.qnapost.updateMany({
    where: { post_id, ...activeQuestionWhere },
    data: { is_archived: true, reserve_user_id: null },
  })
  return new Response(null, { status: count ? 200 : 404 })
}

import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getBoardPermissions } from '@/services/grades'

export async function DELETE(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  const body = await request.json().catch(() => null)
  const reply_id = body?.reply_id
  if (!Number.isSafeInteger(reply_id) || reply_id < 1) return new Response(null, { status: 400 })

  const permissions = await getBoardPermissions(user.grade_id)
  const { count } = await prisma.reply.deleteMany({
    where: {
      reply_id,
      ...(user.grade_id === 1 ? {} : { user_id: user.user_id }),
      post: {
        user_id: { not: '(알 수 없음)' },
        board: { makeup_type: null, comments_enabled: true, ...permissions.where('board_read_auth') },
      },
    },
  })
  return new Response(null, { status: count ? 200 : 403 })
}

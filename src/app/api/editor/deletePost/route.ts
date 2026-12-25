import getCurrentUser from '@/services/getCurrentUser'
import prisma from '@/libs/prisma'

export async function DELETE(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isSafeInteger(post_id) || post_id < 1) return new Response(null, { status: 400 })

  const owner = user.grade_id === 1 ? {} : { user_id: user.user_id, makeup_confirmed: false }
  const archived = await prisma.post.updateMany({
    where: { post_id, board_id: 13, ...owner },
    data: { user_id: '(알 수 없음)', isNotice: false },
  })
  if (archived.count) return new Response(null, { status: 200 })
  const { count } = await prisma.post.deleteMany({
    where: { post_id, board_id: { not: 13 }, ...owner },
  })
  return new Response(null, { status: count ? 200 : 403 })
}

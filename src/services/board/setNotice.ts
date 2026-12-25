import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function setNotice(request: Request, isNotice: boolean) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })
  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isSafeInteger(post_id) || post_id < 1) return new Response(null, { status: 400 })
  const { count } = await prisma.post.updateMany({
    where: { post_id, board: { makeup_type: null }, user_id: { not: '(알 수 없음)' } },
    data: { isNotice },
  })
  return new Response(null, { status: count ? 200 : 404 })
}

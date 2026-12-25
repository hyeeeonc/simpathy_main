import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { isStaff } from '@/services/gradeLabels'
import { getMakeupAccess } from '@/services/board/makeup'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  if (!isStaff(user.grade_id)) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const post_id = body?.post_id
  if (!Number.isSafeInteger(post_id) || post_id < 1) return new Response(null, { status: 400 })

  const { where } = await getMakeupAccess(user)
  const { count } = await prisma.post.updateMany({
    where: { ...where, post_id, makeup_confirmed: false },
    data: { makeup_confirmed: true },
  })
  if (count) return new Response(null, { status: 204 })
  const existing = await prisma.post.findFirst({
    where: { ...where, post_id }, select: { makeup_confirmed: true },
  })
  return new Response(null, { status: existing?.makeup_confirmed ? 204 : 404 })
}

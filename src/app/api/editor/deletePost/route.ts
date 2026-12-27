import getCurrentUser from '@/services/getCurrentUser'
import { removeObject } from '@/services/uploads'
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
  const result = await prisma.$transaction(async tx => {
    const where = { post_id, board_id: { not: 13 }, ...owner }
    const files = await tx.file.findMany({ where: { post: where }, select: { file_addr: true } })
    const { count } = await tx.post.deleteMany({ where })
    return count ? files : null
  })
  if (!result) return new Response(null, { status: 403 })
  await Promise.all(result.map(file => removeObject(file.file_addr)))
  return new Response(null, { status: 200 })
}

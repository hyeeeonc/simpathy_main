import getCurrentUser from '@/services/getCurrentUser'
import prisma from '@/libs/prisma'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (currentUser.grade_id !== 1 && currentUser.grade_id !== 2) {
    return new Response(null, { status: 403 })
  }

  const {
    user_id,
    user_name,
    user_phone,
    user_parent_phone,
    grade_id,
    branch_id,
  } = await request.json()

  const user = await prisma.user.update({
    where: {
      user_id,
    },
    data: {
      user_name,
      user_phone,
      user_parent_phone,
      grade_id,
      branch_id,
    },
  })

  if (!user) return new Response(null, { status: 404 })
  return new Response(null, { status: 200 })
}

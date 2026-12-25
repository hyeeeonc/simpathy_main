import getCurrentUser from '@/services/getCurrentUser'
import prisma from '@/libs/prisma'

export async function GET() {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (currentUser.grade_id !== 1 && currentUser.grade_id !== 2) {
    return new Response(null, { status: 403 })
  }

  const users = await prisma.user.findMany()
  if (!users) return new Response(null, { status: 404 })

  const safeUsers = users.map(({ user_pw, ...user }) => user)
  return new Response(JSON.stringify(safeUsers))
}

export const dynamic = 'force-dynamic'

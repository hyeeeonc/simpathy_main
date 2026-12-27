import { requireUser } from '@/services/access'
import prisma from '@/libs/prisma'

export async function GET() {
  const actor = await requireUser('staff')
  if (actor instanceof Response) return actor
  const users = await prisma.user.findMany()
  return Response.json(users.map(({ user_pw, ...user }) => user), {
    headers: { 'Cache-Control': 'private, no-store' },
  })
}

import prisma from '@/libs/prisma'
import { hash } from 'bcrypt'
import { requireUser } from '@/services/access'

export async function PUT(request: Request) {
  const actor = await requireUser('operator')
  if (actor instanceof Response) return actor
  const { user_id } = await request.json().catch(() => null) ?? {}
  if (typeof user_id !== 'string' || !user_id.trim() || user_id.length > 50) return new Response(null, { status: 400 })
  const result = await prisma.user.updateMany({
    where: { user_id, NOT: { user_id: '(알 수 없음)' } },
    data: { user_pw: await hash('123456', 12) },
  })
  if (!result.count) return new Response(null, { status: 404 })
  return new Response(null, { status: 200 })
}

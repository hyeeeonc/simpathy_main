import prisma from '@/libs/prisma'
import { compare, hash } from 'bcrypt'
import { requireUser } from '@/services/access'
import { validPassword } from '@/services/credentials'

export async function PUT(request: Request) {
  const actor = await requireUser('member')
  if (actor instanceof Response) return actor
  const { before_pw, new_pw } = await request.json().catch(() => null) ?? {}
  if (typeof before_pw !== 'string' || Buffer.byteLength(before_pw) > 72 || !validPassword(new_pw)) {
    return new Response(null, { status: 400 })
  }
  const where = { user_id: actor.user_id }
  const user = await prisma.user.findUnique({ where, select: { user_pw: true } })
  if (!user || !await compare(before_pw, user.user_pw)) return new Response(null, { status: 401 })
  const result = await prisma.user.updateMany({
    where: { ...where, user_pw: user.user_pw }, data: { user_pw: await hash(new_pw, 12) },
  })
  return new Response(null, { status: result.count ? 200 : 409 })
}

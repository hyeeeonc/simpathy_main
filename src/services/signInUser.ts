import prisma from '@/libs/prisma'
import { compare } from 'bcrypt'

export async function signInUser(userId: string, password: string) {
  if (typeof userId !== 'string' || typeof password !== 'string') return null

  const user = await prisma.user.findUnique({
    where: { user_id: userId },
    select: { user_id: true, user_name: true, user_pw: true },
  })
  if (!user || !(await compare(password, user.user_pw))) return null

  return {
    id: user.user_id,
    email: user.user_id,
    name: user.user_name,
  }
}

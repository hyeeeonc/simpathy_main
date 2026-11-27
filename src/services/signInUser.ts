import prisma from '@/libs/prisma'
import { signJwtAccessToken } from '@/libs/jwt'
import { compare } from 'bcrypt'

export async function signInUser(userId: string, password: string) {
  if (typeof userId !== 'string' || typeof password !== 'string') return null

  const user = await prisma.user.findUnique({ where: { user_id: userId } })
  if (!user || !(await compare(password, user.user_pw))) return null

  const { user_pw, ...userWithoutPass } = user
  return {
    email: user.user_id,
    accessToken: signJwtAccessToken(userWithoutPass),
  }
}

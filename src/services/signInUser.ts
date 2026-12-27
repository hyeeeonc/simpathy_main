import { maintenanceAccess, validReviewCode } from './maintenance'
import { accountVersion, allowLogin } from './credentials'
import prisma from '@/libs/prisma'
import { compare } from 'bcrypt'

export async function signInUser(userId: string, password: string, reviewCode?: string) {
  if (!validReviewCode(reviewCode)) return null
  if (typeof userId !== 'string' || typeof password !== 'string') return null

  if (!userId.trim() || userId.length > 50 || !password || Buffer.byteLength(password) > 72 || !allowLogin(userId)) return null
  const user = await prisma.user.findUnique({
    where: { user_id: userId },
    select: { user_id: true, user_name: true, user_pw: true, grade_id: true },
  })
  if (!user || !maintenanceAccess(user) || user.user_id === '(알 수 없음)' || !(await compare(password, user.user_pw))) return null

  return {
    id: user.user_id,
    version: accountVersion(user.user_pw),
    email: user.user_id,
    name: user.user_name,
  }
}

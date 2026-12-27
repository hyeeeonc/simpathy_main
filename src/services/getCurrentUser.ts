import { maintenanceAccess } from './maintenance'
import { accountVersion } from './credentials'
import prisma from '@/libs/prisma'
import { getServerSession } from 'next-auth'
import { cache } from 'react'
import type {} from 'react/canary'

// Share the lookup between server components in the same render.
const getCurrentUser = cache(async () => {
  try {
    const session = await getServerSession({
      providers: [],
      callbacks: {
        session: async ({ session, token }) => ({ ...session, version: token.version }),
      },
    })
    const userId = session?.user?.email
    if (!userId || !session?.version || userId === '(알 수 없음)') return null

    // Read current account data so admin changes take effect immediately.
    const account = await prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        user_pw: true,
        user_name: true,
        user_phone: true,
        user_parent_phone: true,
        grade_id: true,
        branch_id: true,
      },
    })
    if (!account || !maintenanceAccess(account) || accountVersion(account.user_pw) !== session.version) return null
    const { user_pw, ...profile } = account
    return profile
  } catch {
    return null
  }
})

export default getCurrentUser

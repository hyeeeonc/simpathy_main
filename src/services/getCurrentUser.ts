import prisma from '@/libs/prisma'
import { getServerSession } from 'next-auth'
import { cache } from 'react'
import type {} from 'react/canary'

// Share the lookup between server components in the same render.
const getCurrentUser = cache(async () => {
  try {
    const session = await getServerSession()
    const userId = session?.user?.email
    if (!userId) return null

    // Read current account data so admin changes take effect immediately.
    return await prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        user_name: true,
        user_phone: true,
        user_parent_phone: true,
        grade_id: true,
        branch_id: true,
      },
    })
  } catch {
    return null
  }
})

export default getCurrentUser

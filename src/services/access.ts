import getCurrentUser from '@/services/getCurrentUser'
import { isStaff } from '@/services/gradeLabels'

export async function requireUser(role: 'operator' | 'staff' | 'member') {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  if ((role === 'operator' && user.grade_id !== 1) || (role === 'staff' && !isStaff(user.grade_id))) {
    return new Response(null, { status: 403 })
  }
  return user
}

export function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647
}

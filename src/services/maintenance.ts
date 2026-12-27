import { timingSafeEqual } from 'node:crypto'
import { isStaff } from './gradeLabels'

export const inMaintenance = () => process.env.MAINTENANCE_MODE === 'true'

export function maintenanceAccess(user: { grade_id: number; user_id: string }) {
  if (!inMaintenance()) return true
  if (user.user_id === '(알 수 없음)') return false
  const testers = process.env.MAINTENANCE_STUDENTS?.split(',').map(id => id.trim()).filter(Boolean)
  return isStaff(user.grade_id) || testers?.includes(user.user_id) === true
}

export function validReviewCode(input: unknown) {
  if (!inMaintenance()) return true
  const code = process.env.MAINTENANCE_CODE
  if (!code || code.length < 16 || typeof input !== 'string' || input.length !== code.length) return false
  const value = Buffer.from(input)
  const expected = Buffer.from(code)
  return value.length === expected.length && timingSafeEqual(value, expected)
}

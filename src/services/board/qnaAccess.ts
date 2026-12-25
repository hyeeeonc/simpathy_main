import { getGrades, gradePermissions } from '@/services/grades'
import { getSiteSetting } from '@/services/siteSettings'

export const accessKey = 'qna-access'
export type QnaPolicy = { read: number; write: number }

function validId(id: unknown) {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 && id <= 2147483647
}

export function validPolicy(input: unknown): input is QnaPolicy {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false
  const value = input as Record<string, unknown>
  return validId(value.read) && validId(value.write)
}

export async function getQnaPolicy(): Promise<QnaPolicy | null> {
  const value = await getSiteSetting(accessKey)
  return validPolicy(value) ? value : null
}

export async function getQnaAccess(gradeId: number, pendingGrades = getGrades()) {
  const [grades, policy] = await Promise.all([pendingGrades, getQnaPolicy()])
  if (!policy) return { read: false, write: false }
  const { allows } = gradePermissions(gradeId, grades)
  const read = allows(policy.read)
  return { read, write: read && allows(policy.write) }
}

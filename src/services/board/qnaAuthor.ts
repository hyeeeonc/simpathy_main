import { isStaff } from '@/services/gradeLabels'

export const qnaAuthorSelect = { user_name: true, grade_id: true } as const

export function formatQnaAuthor(
  userId: string | null,
  author: { user_name: string; grade_id: number } | null,
): string {
  if (!userId || !author || isStaff(author.grade_id)) return userId ?? ''

  const name = author.user_name
  if (name === '(알 수 없음)' || name.length < 2) return userId

  // 네 글자 이름은 세 번째 글자를 가린다. 끝이 영문·숫자이면 두 번째를 가린다.
  const index = name.length === 4 && !/[0-9A-Za-z]/.test(name[3]) ? 2 : 1
  const masked = name.slice(0, index) + '*' + name.slice(index + 1)
  return userId.replace(name, masked)
}

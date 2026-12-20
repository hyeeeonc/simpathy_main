export const membershipLevels = [
  { id: 3, name: '현장 수강생' },
  { id: 4, name: '현장 수강생(영상 미시청)' },
  { id: 5, name: '종합 수강생' },
  { id: 6, name: '비회원' },
] as const

export function isFixedGrade(id: number) {
  return id === 1 || id === 2
}

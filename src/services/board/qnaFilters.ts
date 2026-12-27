// Use the same stored values in the editors, search controls and database filters.
export const qnaTargets = [
  { value: '강의', label: '강의' },
  { value: '교재(강의교재)', label: '교재(강의교재)' },
  { value: '교재(학습자료)', label: '교재(학습자료)', editorLabel: '교재(학습자료 - 복습시트, 에필로그 등)' },
  { value: '기출문제', label: '평가원 기출' },
  { value: '학습법', label: '학습법' },
  { value: '기타', label: '기타' },
]

export type QnaSearchParams = Record<string, string | string[] | undefined>

export function readQnaFilters({ isAnswered, qnaType, qnaTarget, search }: QnaSearchParams) {
  return {
    isAnswered: isAnswered === '0' || isAnswered === '1' || isAnswered === '2' ? isAnswered : '',
    qnaType: typeof qnaType === 'string' && qnaType.length <= 50 ? qnaType : '',
    qnaTarget: qnaTargets.find(option => option.value === qnaTarget)?.value ?? '',
    search: typeof search === 'string' ? search : '',
  }
}

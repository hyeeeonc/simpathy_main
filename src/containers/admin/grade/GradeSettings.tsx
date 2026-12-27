'use client'

import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'
import { Button, IconButton, Input } from '@material-tailwind/react'
import { ContentBoxCellContainer, ContentBoxCellContentContainer, ContentBoxSectionTitle } from '@/components/ContentBox'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { isFixedGrade } from '@/services/gradeLabels'

type Grade = { grade_id: number; grade_name: string }

export default function GradeSettings({ grades }: { grades: Grade[] }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function change(method: 'POST' | 'PUT' | 'DELETE', body: Record<string, string | number>) {
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/admin/grades', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await response.json()
      setStatus(result.message)
      if (response.ok && method === 'POST') setName('')
      if (response.ok || response.status === 409) router.refresh()
    } catch {
      setStatus('등급 변경 중 문제가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void change('POST', { name })
  }

  function move(grade: Grade, neighbor: Grade | undefined) {
    if (!neighbor) return
    if (window.confirm(`‘${grade.grade_name}’과 ‘${neighbor.grade_name}’의 순서를 바꿀까요? 일반 게시판, 질문 게시판, 보강 신청의 읽기·쓰기 대상이 달라질 수 있습니다.`)) {
      void change('PUT', { id: grade.grade_id, neighborId: neighbor.grade_id })
    }
  }

  function remove(grade: Grade) {
    if (window.confirm(`‘${grade.grade_name}’ 등급을 삭제할까요?`)) {
      void change('DELETE', { id: grade.grade_id })
    }
  }

  return (
    <ContentBoxCellContainer>
      <ContentBoxCellContentContainer>
        <ContentBoxSectionTitle>등급 순서</ContentBoxSectionTitle>
        <p className="mb-4 px-5 text-sm text-gray-700">각 게시판은 설정한 등급과 그 위 등급에 권한을 줍니다. 운영자·조교·현장 수강생은 이동하거나 삭제할 수 없습니다.</p>
        {status && <p className="mb-3 px-5 text-sm" role="status">{status}</p>}
        <ol className="mx-5 divide-y divide-solid divide-[#ddd] border-y border-solid border-[#ddd]">
          {grades.map((grade, index) => {
            const id = grade.grade_id
            const fixed = isFixedGrade(id)
            const previous = grades[index - 1]
            const next = grades[index + 1]
            return (
              <li key={id} className="flex min-h-[56px] items-center justify-between gap-2 py-3 text-sm mob:text-base">
                <div className="min-w-0 break-words">
                  <strong>{grade.grade_name}</strong>
                  {fixed && <span className="ml-2 text-sm text-gray-600">고정</span>}
                </div>
                {!fixed && (
                  <div className="ml-auto flex shrink-0 items-center">
                    <IconButton variant="text" size="sm" disabled={busy || !previous || isFixedGrade(previous.grade_id)} onClick={() => move(grade, previous)} aria-label={`${grade.grade_name} 위로`}>
                      <ChevronUpIcon className="h-4 w-4" />
                    </IconButton>
                    <IconButton variant="text" size="sm" disabled={busy || !next || isFixedGrade(next.grade_id)} onClick={() => move(grade, next)} aria-label={`${grade.grade_name} 아래로`}>
                      <ChevronDownIcon className="h-4 w-4" />
                    </IconButton>
                    <Button variant="outlined" size="sm" disabled={busy} onClick={() => remove(grade)} aria-label={`${grade.grade_name} 삭제`}>삭제</Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        <ContentBoxSectionTitle spaced>새 등급 등록</ContentBoxSectionTitle>
        <form onSubmit={add} className="mx-5 flex flex-wrap items-center justify-end gap-3">
          <div className="min-w-0 flex-auto basis-60">
            <Input label="새 등급 이름" value={name} onChange={event => setName(event.target.value)}
              required maxLength={50} disabled={busy} crossOrigin={undefined} />
          </div>
          <Button variant="outlined" type="submit" disabled={busy || !name.trim()}>등급 추가</Button>
        </form>
        <p className="mx-5 mt-3 text-sm text-gray-600">새 등급은 맨 아래에 추가됩니다. 위아래 화살표로 순서를 조정하세요.</p>
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { isFixedGrade, membershipLevels } from '@/services/gradeLabels'

type Grade = { grade_id: number; grade_name: string; grade_level: number }

const action = 'rounded border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'

export default function GradeSettings({ grades }: { grades: Grade[] }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [level, setLevel] = useState(3)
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
    void change('POST', { name, level })
  }

  function move(grade: Grade, neighbor: Grade | undefined) {
    if (!neighbor) return
    if (window.confirm(`‘${grade.grade_name}’과 ‘${neighbor.grade_name}’의 순서를 바꿀까요? 일반 게시판의 읽기·쓰기 대상이 달라질 수 있습니다.`)) {
      void change('PUT', { id: grade.grade_id, neighborId: neighbor.grade_id })
    }
  }

  function remove(grade: Grade) {
    if (window.confirm(`‘${grade.grade_name}’ 등급을 삭제할까요?`)) {
      void change('DELETE', { id: grade.grade_id })
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm">일반 게시판은 설정된 등급과 그 위 등급에 권한을 줍니다. 운영자와 조교의 위치는 고정입니다.</p>
      <p className="text-sm" role="status">{status}</p>
      <ol className="space-y-2">
        {grades.map((grade, index) => {
          const id = grade.grade_id
          const fixed = isFixedGrade(id)
          const previous = grades[index - 1]
          const next = grades[index + 1]
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded border p-3">
              <span>
                <strong>{grade.grade_name}</strong>
                {fixed ? ' · 고정' : ` · 수강 기준 ${membershipLevels.find(option => option.id === grade.grade_level)?.name ?? ''}`}
              </span>
              {!fixed && (
                <div className="flex flex-wrap gap-2">
                  <button className={action} disabled={busy || !previous || isFixedGrade(previous.grade_id)} onClick={() => move(grade, previous)} aria-label={`${grade.grade_name} 위로`}>위로</button>
                  <button className={action} disabled={busy || !next || isFixedGrade(next.grade_id)} onClick={() => move(grade, next)} aria-label={`${grade.grade_name} 아래로`}>아래로</button>
                  <button className={action} disabled={busy} onClick={() => remove(grade)} aria-label={`${grade.grade_name} 삭제`}>삭제</button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <form onSubmit={add} className="flex flex-wrap items-end gap-3 rounded border p-4">
        <label className="grid gap-1 text-sm">
          새 등급 이름
          <input value={name} onChange={event => setName(event.target.value)} className={action} required maxLength={50} disabled={busy} />
        </label>
        <label className="grid gap-1 text-sm">
          수강 기준
          <select value={level} onChange={event => setLevel(Number(event.target.value))} className={action} disabled={busy}>
            {membershipLevels.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
        </label>
        <button className={action} disabled={busy || !name.trim()}>등급 추가</button>
        <p className="w-full text-sm">수강 기준으로 질문, 지점별 게시판, 출석 기능의 기존 접근 규칙을 적용합니다.</p>
      </form>
    </div>
  )
}

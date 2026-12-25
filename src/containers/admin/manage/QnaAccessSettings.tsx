'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@material-tailwind/react'
import {
  ContentBoxCellContainer, ContentBoxCellContentContainer, ContentBoxSectionTitle,
  ContentBoxCellContentWrapper, ContentBoxCellContentTitle,
} from '@/components/ContentBox'
import type { QnaPolicy } from '@/services/board/qnaAccess'

export default function QnaAccessSettings({ initial, grades }: {
  initial: QnaPolicy | null
  grades: { grade_id: number; grade_name: string }[]
}) {
  const [policy, setPolicy] = useState<Partial<QnaPolicy>>(initial ?? {})
  const selected = (key: keyof QnaPolicy) => grades.some(g => g.grade_id === policy[key])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function save(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/admin/qna/access', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(policy),
      })
      if (response.ok) setMessage('질문 게시판 권한을 저장했습니다.')
      else if (response.status === 400) setMessage('쓰기 범위가 읽기 범위보다 넓습니다.')
      else if (response.status === 409) setMessage('등급이 변경되었습니다. 새로고침 후 다시 선택해 주세요.')
      else setMessage('운영자 계정으로 다시 로그인해 주세요.')
    } catch {
      setMessage('저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ContentBoxCellContainer>
      <ContentBoxCellContentContainer>
        <ContentBoxSectionTitle>질문 게시판 권한</ContentBoxSectionTitle>
        <form onSubmit={save}>
          <p className="px-5 pb-3 text-sm leading-6 text-gray-700">
            회원 등급 관리에서 정한 순서에 따라 선택한 등급과 그 위 등급까지 허용합니다.
            질문·답글 작성과 재질문에는 읽기와 쓰기 권한이 모두 필요합니다.
          </p>
          {(['read', 'write'] as const).map(key => {
            const label = key === 'read' ? '읽기 권한' : '쓰기 권한'
            return (
              <ContentBoxCellContentWrapper key={key}>
                <ContentBoxCellContentTitle>{label}</ContentBoxCellContentTitle>
                <select aria-label={'질문 게시판 ' + label} disabled={busy}
                  required className="max-w-[65%] text-sm" value={selected(key) ? policy[key] : ''}
                  onChange={event => {
                    setMessage('')
                    setPolicy({ ...policy, [key]: Number(event.target.value) })
                  }}>
                  {!selected(key) && <option value="" disabled>등급 선택</option>}
                  {grades.map(g => <option key={g.grade_id} value={g.grade_id}>{g.grade_name}</option>)}
                </select>
              </ContentBoxCellContentWrapper>
            )
          })}
          <div className="flex flex-wrap items-center justify-end gap-3 p-5">
            <span role="status" className="text-sm">{message}</span>
            <Button variant="outlined" type="submit" disabled={busy || !selected('read') || !selected('write')}>권한 저장</Button>
          </div>
        </form>
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

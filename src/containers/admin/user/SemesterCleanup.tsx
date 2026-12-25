'use client'

import { useState } from 'react'
import { Button, Input } from '@material-tailwind/react'
import { ContentBoxCellContainer, ContentBoxCellContentContainer, ContentBoxSectionTitle } from '@/components/ContentBox'

type Preview = {
  count: number
  issuedAt: number
  token: string
  groups: { name: string; count: number }[]
}

const phrase = '학생 전체 삭제'

export default function SemesterCleanup() {
  const [preview, setPreview] = useState<Preview | null>(null)
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function reset() {
    setConfirmation('')
    setPreview(null)
    setMessage('')
  }

  async function request(execute: boolean) {
    if (busy) return
    if (execute && (!preview?.count || confirmation !== phrase ||
      !window.confirm(`전 지점의 계정 ${preview.count}개를 영구 삭제할까요? 삭제한 계정은 복구할 수 없습니다.`))) return
    setBusy(true)
    reset()
    try {
      const response = await fetch('/api/admin/users/semester', {
        method: execute ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: execute && preview ? JSON.stringify({
          count: preview.count, issuedAt: preview.issuedAt, token: preview.token, confirmation,
        }) : undefined,
      })
      const result = await response.json()
      if (!response.ok) setMessage(result.message ?? '다시 로그인하고 대상을 확인해 주세요.')
      else if (!execute) setPreview(result)
      else {
        window.alert(`계정 ${result.count}개를 삭제했습니다. 질문 ${result.questions}건은 아카이브에 보존했습니다.`)
        window.location.reload()
      }
    } catch {
      setMessage('처리 결과를 확인할 수 없습니다. 새로고침 후 회원 목록을 확인해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ContentBoxCellContainer id="semester-cleanup">
      <ContentBoxCellContentContainer>
        <ContentBoxSectionTitle>연간 학생 일괄 삭제</ContentBoxSectionTitle>
        <div className="space-y-4 px-3 pb-4 text-sm leading-6 mob:px-5">
          <p>목록의 필터나 선택과 관계없이 전 지점의 학생, 비회원, 추가 등급 계정을 삭제합니다.
            운영자·조교·(알 수 없음) 계정은 유지합니다.</p>
          <p>삭제된 계정은 로그인할 수 없습니다. 글·댓글·상담 기록은 (알 수 없음)으로 남고,
            학생이 작성한 질문과 그 답변은 아카이브에서 볼 수 있습니다. 계정과 개인 알림은 복구할 수 없습니다.</p>
          {!preview ? (
            <Button variant="outlined" disabled={busy} onClick={() => request(false)}>
              {busy ? '처리 중' : '삭제 대상 확인'}
            </Button>
          ) : (
            <>
              <strong className="block">전체 삭제 대상 {preview.count}명</strong>
              <ul>{preview.groups.map((group, index) => (
                <li key={index} className="flex justify-between gap-4">
                  <span>{group.name}</span><span>{group.count}명</span>
                </li>
              ))}</ul>
              {preview.count > 0 && (
                <>
                  <p>10분 안에 <strong>{phrase}</strong>를 정확히 입력해 주세요.</p>
                  <Input label="확인 문구" value={confirmation} autoComplete="off" crossOrigin={undefined}
                    onChange={event => setConfirmation(event.target.value)} />
                </>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outlined" onClick={reset}>취소</Button>
                {preview.count > 0 && (
                  <Button color="red" disabled={busy || confirmation !== phrase} onClick={() => request(true)}>
                    {preview.count}명 영구 삭제
                  </Button>
                )}
              </div>
            </>
          )}
          <div role="status">{message}</div>
        </div>
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

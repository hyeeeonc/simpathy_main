'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ArchiveQuestionsButton({ count }: { count: number }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function archive() {
    if (!window.confirm(`현재 질문 ${count.toLocaleString('ko-KR')}건을 모두 보관할까요? 보관된 글은 일반 질문게시판에서 내려가고 관리자 아카이브에서 볼 수 있습니다.`)) return
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/admin/qna/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expectedCount: count }),
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus(result.message ?? '질문을 보관하지 못했습니다.')
        if (response.status === 409) router.refresh()
        return
      }
      setStatus(`질문 ${result.count.toLocaleString('ko-KR')}건을 보관했습니다.`)
      router.refresh()
    } catch {
      setStatus('질문을 보관하지 못했습니다. 새로고침 후 대상 건수를 확인해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="rounded border border-gray-700 px-4 py-2 text-sm font-medium disabled:opacity-50"
        disabled={busy || count === 0}
        onClick={archive}
      >
        {busy ? '보관 중' : `현재 질문 전체 보관 (${count.toLocaleString('ko-KR')}건)`}
      </button>
      <span role="status">{status}</span>
    </div>
  )
}

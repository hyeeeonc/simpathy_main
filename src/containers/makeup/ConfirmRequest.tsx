'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ConfirmRequest({ postId }: { postId: number }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function confirmRequest() {
    if (saving || !window.confirm('이 보강 신청을 확인 완료로 표시할까요?')) return
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/board/makeup/confirm', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId }),
      })
      if (res.ok) router.refresh()
      else setError(res.status === 401 ? '다시 로그인해 주세요.' : '신청 내역과 확인 권한을 확인해 주세요.')
    } catch {
      setError('저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <div>
      <button type="button" disabled={saving} onClick={confirmRequest}
        className="rounded-lg bg-[#144a70] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#103956] disabled:opacity-60">
        {saving ? '저장 중' : '확인 완료'}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}

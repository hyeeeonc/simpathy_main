'use client'

import type { Branch } from '@/types/branch'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

const action = 'rounded border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'

function BranchForm({ branch, onDone }: { branch?: Branch; onDone: (message: string) => void }) {
  const [name, setName] = useState(branch?.branch_name ?? '')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function change(method: 'POST' | 'PUT' | 'DELETE') {
    const url = method === 'POST' ? 'addBranch' : method === 'PUT' ? 'updateBranch' : 'deleteBranch'
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch(`/api/branch/${url}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branch_id: branch?.branch_id, branch_name: name }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setStatus(result?.message ?? '지점 변경 중 문제가 발생했습니다.')
        return
      }
      if (method === 'POST') setName('')
      onDone(method === 'DELETE' ? '지점을 삭제했습니다.' : '지점 이름을 저장했습니다.')
    } catch {
      setStatus('지점 변경 중 문제가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void change(branch ? 'PUT' : 'POST')
  }

  function remove() {
    if (branch && window.confirm(`‘${branch.branch_name}’ 지점을 삭제할까요?`)) void change('DELETE')
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <label className="grid min-w-0 gap-1 text-sm">
        {branch ? `${branch.branch_name} 지점 이름` : '새 지점 이름'}
        <input
          className="min-w-0 rounded border border-gray-300 px-3 py-2"
          value={name}
          disabled={busy}
          maxLength={50}
          required
          onChange={event => setName(event.target.value)}
        />
      </label>
      <button className={action} disabled={busy || !name.trim()}>{branch ? '이름 저장' : '지점 추가'}</button>
      {branch && <button type="button" className={action} disabled={busy} onClick={remove}>삭제</button>}
      <span className="w-full text-sm" role="status">{status}</span>
    </form>
  )
}

export default function AdminBranch({ branches }: { branches: Branch[] }) {
  const router = useRouter()
  const [status, setStatus] = useState('')

  function refresh(message: string) {
    setStatus(message)
    router.refresh()
  }

  return (
    <div className="space-y-3">
      <p className="text-sm">회원이나 출석·상담·게시물 기록이 연결된 지점은 삭제할 수 없습니다.</p>
      <p className="text-sm" role="status">{status}</p>
      <div className="space-y-3">
        {branches.map(branch => (
          <div key={`${branch.branch_id}:${branch.branch_name}`} className="rounded border p-4">
            <BranchForm branch={branch} onDone={refresh} />
          </div>
        ))}
      </div>
      <div className="rounded border p-4">
        <BranchForm onDone={refresh} />
      </div>
    </div>
  )
}

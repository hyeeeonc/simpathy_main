'use client'

import { Button, Input } from '@material-tailwind/react'
import { ContentBoxCellContainer, ContentBoxCellContentContainer, ContentBoxSectionTitle } from '@/components/ContentBox'

import type { Branch } from '@/types/branch'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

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
    <form onSubmit={submit} className={`flex flex-wrap items-center justify-end gap-3 py-4${branch ? '' : ' mx-5'}`}>
      <div className="min-w-0 flex-auto basis-60">
        <Input label={branch ? '지점 이름' : '새 지점 이름'}
          aria-label={branch ? `${branch.branch_name} 지점 이름` : '새 지점 이름'}
          value={name} disabled={busy} maxLength={50} required crossOrigin={undefined}
          onChange={event => setName(event.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" variant="outlined" disabled={busy || !name.trim()}>{branch ? '이름 저장' : '지점 추가'}</Button>
        {branch && <Button type="button" variant="outlined" disabled={busy} onClick={remove}>삭제</Button>}
      </div>
      {status && <span className="w-full text-sm" role="status">{status}</span>}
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
    <ContentBoxCellContainer>
      <ContentBoxCellContentContainer>
        <ContentBoxSectionTitle>지점 편집</ContentBoxSectionTitle>
        <p className="mb-4 px-5 text-sm text-gray-700">회원이나 상담 기록이 연결된 지점은 삭제할 수 없습니다.</p>
        {status && <p className="mb-3 px-5 text-sm" role="status">{status}</p>}
        <div className="mx-5 divide-y divide-solid divide-[#ddd] border-y border-solid border-[#ddd]">
          {branches.map(branch => (
            <BranchForm key={`${branch.branch_id}:${branch.branch_name}`} branch={branch} onDone={refresh} />
          ))}
        </div>
        <ContentBoxSectionTitle spaced>새 지점 등록</ContentBoxSectionTitle>
        <BranchForm onDone={refresh} />
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

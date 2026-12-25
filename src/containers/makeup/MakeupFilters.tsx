'use client'

import { Option, Select } from '@material-tailwind/react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { BoardSearchContainer } from '@/containers/board/StatusBoardTable'
import BoardWriteButton from '@/containers/board/BoardWriteButton'

export default function MakeupFilters({ types, type, pending, boardId }: {
  types: string[]
  type: string
  pending: boolean
  boardId?: number
}) {
  const router = useRouter()
  const [loading, startTransition] = useTransition()
  function filter(nextType: string, onlyPending: boolean) {
    const query = new URLSearchParams()
    if (nextType) query.set('type', nextType)
    if (onlyPending) query.set('pending', '1')
    startTransition(() => router.push('/board/makeup' + (query.size ? '?' + query : '')))
  }

  return (
    <>
      <BoardSearchContainer>
        <Select label="상태" value={pending ? '1' : ''} disabled={loading}
          onChange={value => filter(type, value === '1')}>
          <Option value="">전체</Option>
          <Option value="1">확인 대기</Option>
        </Select>
        <Select label="신청 유형" value={type} disabled={loading}
          onChange={value => filter(value ?? '', pending)}>
          {['', ...types].map(value => (
            <Option key={value} value={value}>
              {value === 'video' ? '복습 영상' : value === 'branch' ? '타 지점' : '전체'}
            </Option>
          ))}
        </Select>
      </BoardSearchContainer>
      {boardId && <BoardWriteButton board_id={boardId} label="신청하기" />}
    </>
  )
}

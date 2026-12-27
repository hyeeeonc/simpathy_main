'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Button, Input, Option, Select } from '@material-tailwind/react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { qnaTargets, readQnaFilters } from '@/services/board/qnaFilters'
import { BoardSearchContainer } from './StatusBoardTable'

export default function QnaFilters({ qnaTypes }: { qnaTypes: string[] }) {
  const params = useSearchParams()
  const field = (key: string) => {
    const values = params.getAll(key)
    return values.length === 1 ? values[0] : undefined
  }
  const initial = readQnaFilters({
    isAnswered: field('isAnswered'), qnaType: field('qnaType'),
    qnaTarget: field('qnaTarget'), search: field('search'),
  })

  // Reset pending edits when navigating back, forward or to another page.
  return <FilterForm key={params.toString()} qnaTypes={qnaTypes} initial={initial} />
}

function FilterForm({ qnaTypes, initial }: {
  qnaTypes: string[]
  initial: ReturnType<typeof readQnaFilters>
}) {
  const router = useRouter()
  const path = usePathname()
  const [isAnswered, setIsAnswered] = useState(initial.isAnswered)
  const [qnaType, setQnaType] = useState(initial.qnaType)
  const [qnaTarget, setQnaTarget] = useState(initial.qnaTarget)
  const [search, setSearch] = useState(initial.search)

  // Material Tailwind indexes the direct children and caches their values on mount.
  const types = ['', ...qnaTypes]
  if (qnaType && !types.includes(qnaType)) types.push(qnaType)

  function apply() {
    const next = new URLSearchParams()
    if (isAnswered) next.set('isAnswered', isAnswered)
    if (qnaType) next.set('qnaType', qnaType)
    if (qnaTarget) next.set('qnaTarget', qnaTarget)
    if (search) next.set('search', search)
    router.push(next.size ? `${path}?${next}` : path)
  }

  return (
    <form onSubmit={event => { event.preventDefault(); apply() }}>
      <BoardSearchContainer>
        <Select label="상태" value={isAnswered} onChange={value => setIsAnswered(value ?? '')}>
          <Option value="">전체</Option>
          <Option value="0">답변대기</Option>
          <Option value="1">답변완료</Option>
          <Option value="2">재질문</Option>
        </Select>
        <Select key={JSON.stringify(types)} label="종류" value={qnaType}
          onChange={value => setQnaType(value ?? '')}>
          {types.map(type => <Option key={type} value={type}>{type || '전체'}</Option>)}
        </Select>
        <Select label="질문대상" value={qnaTarget} onChange={value => setQnaTarget(value ?? '')}>
          {[{ value: '', label: '전체' }, ...qnaTargets].map(({ value, label }) => (
            <Option key={value} value={value}>{label}</Option>
          ))}
        </Select>
        <Input label="제목·본문·답글 검색" value={search}
          onChange={event => setSearch(event.target.value)}
          icon={
            <button type="submit" aria-label="검색">
              <MagnifyingGlassIcon className="h-5 w-5" />
            </button>
          }
          crossOrigin={undefined}
        />
      </BoardSearchContainer>
      <div className="mb-[10px] flex justify-end">
        <Button type="submit" variant="outlined">적용하기</Button>
      </div>
    </form>
  )
}

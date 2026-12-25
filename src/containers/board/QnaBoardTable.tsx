'use client'

import styled from 'styled-components'
import StatusBoardTable, { BoardSearchContainer, BoardTableAnsweredIndicator } from './StatusBoardTable'
import { ChangeEvent, useState } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Select, Option, Input, Button } from '@material-tailwind/react'
import { useRouter, useSearchParams } from 'next/navigation'
import TooltipPortal from './TooltipPortal'

const BoardQnaTypeButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;

  margin-bottom: 10px;
`

const QnaAnswerType = ({
  isAnswered,
  reserveUserName,
}: {
  isAnswered: number
  reserveUserName?: string
}) => {
  if (isAnswered === 1) {
    return (
      <BoardTableAnsweredIndicator style={{ backgroundColor: 'rgb(2 132 199)' }}>
        답변완료
      </BoardTableAnsweredIndicator>
    )
  } else {
    if (reserveUserName) {
      return (
        <BoardTableAnsweredIndicator style={{ backgroundColor: '#f87171'}}>
          예약중
        </BoardTableAnsweredIndicator>
      )
    } else {
      if (isAnswered === 0) {
        return (
          <BoardTableAnsweredIndicator style={{ backgroundColor: '#999' }}>
            답변대기
          </BoardTableAnsweredIndicator>
        )
      }
      return (
        <>
          <BoardTableAnsweredIndicator style={{ backgroundColor: '#2EC4B6' }}>
            재질문
          </BoardTableAnsweredIndicator>
        </>
      )
    }
  }
}

const QnaBoardTable = ({
  qnaTypes,
  isUser,
  posts,
  isAdmin,
  currentUser,
}: {
  qnaTypes?: string[]
  isUser: boolean
  posts: any[]
  isAdmin: boolean
  currentUser: any
}) => {
  const router = useRouter()
  const params = useSearchParams()

  const [isAnswered, setIsAnswered] = useState(params?.get('isAnswered') ?? '')

  const handleAnswered = (e: any) => {
    setIsAnswered(e)
  }

  const [qnaType, setQnaType] = useState(params?.get('qnaType') ?? '')

  const handleQnaType = (e: any) => {
    setQnaType(e)
  }

  const [qnaTarget, setQnaTarget] = useState(params?.get('qnaTarget') ?? '')

  const handleQnaTarget = (e: any) => {
    setQnaTarget(e)
  }

  const [search, setSearch] = useState(params?.get('search') ?? '')

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
  }

  const searchSubmit = () => {
    const query = new URLSearchParams()
    if (isAnswered) query.set('isAnswered', isAnswered)
    if (qnaType) query.set('qnaType', qnaType)
    if (qnaTarget) query.set('qnaTarget', qnaTarget)
    if (search) query.set('search', search)

    const path = isAdmin ? '/admin/qna' : '/board/qna'
    router.push(query.toString() ? `${path}?${query}` : path)
  }

  const handleKeyPress = (e: any): void => {
    if (e.key === 'Enter') {
      searchSubmit()
    }
  }

  // 툴팁 상태
  const [tooltip, setTooltip] = useState<{x: number, y: number, text: string} | null>(null)

  return (
    <>
      {!isUser && (
        <>
          <BoardSearchContainer>
            <Select label="상태" value={isAnswered} onChange={handleAnswered}>
              <Option value={''}>전체</Option>
              <Option value={'0'}>답변대기</Option>
              <Option value={'1'}>답변완료</Option>
              <Option value={'2'}>재질문</Option>
            </Select>
            <Select label="종류" value={qnaType} onChange={handleQnaType}>
              <Option value={''}>전체</Option>
              {qnaTypes?.map(type => <Option key={type} value={type}>{type}</Option>)}
            </Select>
            <Select
              label="질문대상"
              value={qnaTarget}
              onChange={handleQnaTarget}
            >
              <Option value={''}>전체</Option>
              <Option value={'강의'}>강의</Option>
              <Option value={'교재(강의교재)'}>교재(강의교재)</Option>
              <Option value={'교재(학습자료)'}>교재(학습자료)</Option>
              <Option value={'기출문제'}>평가원 기출</Option>
              <Option value={'기타'}>기타</Option>
            </Select>
            <Input
              label="제목·본문·답글 검색" value={search}
              onChange={handleSearch}
              onKeyPress={handleKeyPress}
              icon={
                <MagnifyingGlassIcon
                  className="h-5 w-5 cursor-pointer"
                  onClick={searchSubmit}
                />
              }
              crossOrigin={undefined}
            />
          </BoardSearchContainer>
          <BoardQnaTypeButtonContainer>
            <Button onClick={searchSubmit} variant="outlined">
              적용하기
            </Button>
          </BoardQnaTypeButtonContainer>
        </>
      )}
      <StatusBoardTable rows={posts.map(post => ({
        id: post.post_id,
        href: `${isAdmin ? '/admin/qna' : '/board/qna'}/${post.post_id}`,
        status: <QnaAnswerType isAnswered={post.post_isAnswered} reserveUserName={post.reserve_user_id} />,
        prefix: `[${post.post_qnatype}][${post.post_qnatarget}]`,
        title: post.post_title,
        replyCount: post.replyCount,
        author: post.user_id,
        authorLink: post.original_user_id && currentUser?.grade_id <= 2 ? (
          <a href={`/board/qna/user/${encodeURIComponent(post.original_user_id)}`}
            onMouseEnter={event => {
              const rect = event.currentTarget.getBoundingClientRect()
              setTooltip({ x: rect.left + rect.width / 2, y: rect.top - 8, text: post.original_user_id })
            }}
            onMouseLeave={() => setTooltip(null)}>
            {post.user_id}
          </a>
        ) : undefined,
        date: post.formattedDate,
      }))} />
      {tooltip && (
        <TooltipPortal x={tooltip.x} y={tooltip.y} onClose={() => setTooltip(null)}>
          {tooltip.text}
        </TooltipPortal>
      )}
    </>
  )
}

export default QnaBoardTable

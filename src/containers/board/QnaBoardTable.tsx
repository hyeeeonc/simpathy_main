'use client'

import { qnaUserPath } from '@/services/board/qnaUserPath'
import { isStaff } from '@/services/gradeLabels'
import { useState } from 'react'
import StatusBoardTable, { BoardTableAnsweredIndicator } from './StatusBoardTable'
import QnaFilters from './QnaFilters'
import TooltipPortal from './TooltipPortal'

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
  // 툴팁 상태
  const [tooltip, setTooltip] = useState<{x: number, y: number, text: string} | null>(null)

  return (
    <>
      {!isUser && <QnaFilters qnaTypes={qnaTypes ?? []} />}
      <StatusBoardTable rows={posts.map(post => ({
        id: post.post_id,
        href: `${isAdmin ? '/admin/qna' : '/board/qna'}/${post.post_id}`,
        status: <QnaAnswerType isAnswered={post.post_isAnswered} reserveUserName={post.reserve_user_id} />,
        prefix: `[${post.post_qnatype}][${post.post_qnatarget}]`,
        title: post.post_title,
        replyCount: post.replyCount,
        author: post.user_id,
        authorLink: post.original_user_id && isStaff(currentUser.grade_id) ? (
          <a href={qnaUserPath('user', post.original_user_id)}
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

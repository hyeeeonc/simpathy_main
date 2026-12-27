'use client'

import styled from 'styled-components'
import Link from 'next/link'
import { formatSeoulDate } from '@/utils/date'
import QnaFilters from './QnaFilters'

const BoardTableAnsweredIndicator = styled.div`
  white-space: nowrap;
  padding: 2px 5px;

  font-size: 12px;
  color: white;

  border-radius: 5px;

  margin-right: 5px;

  display: inline;
`

const TruncatedText = styled.p`
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 원하는 줄 수 (여기서는 2줄로 제한) */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
`

const QnaAnswerType = ({ isAnswered }: { isAnswered: number }) => {
  if (isAnswered === 1) {
    return (
      <BoardTableAnsweredIndicator
        style={{ backgroundColor: 'rgb(2 132 199)' }}
      >
        답변완료
      </BoardTableAnsweredIndicator>
    )
  } else if (isAnswered === 0) {
    return (
      <BoardTableAnsweredIndicator style={{ backgroundColor: '#999' }}>
        답변대기
      </BoardTableAnsweredIndicator>
    )
  }
  return (
    <BoardTableAnsweredIndicator style={{ backgroundColor: '#2EC4B6' }}>
      재질문
    </BoardTableAnsweredIndicator>
  )
}

const QnaReplyTable = ({
  qnaTypes,
  replies,
}: {
  qnaTypes: string[]
  replies: {
    reply_id: number
    reply_upload_time: Date | null
    reply_content: string | null
    qnapost: {
      post_id: number
      post_title: string
      post_isAnswered: number
      author: string
      archived: boolean
    }
  }[]
}) => {
  return (
    <>
      <QnaFilters qnaTypes={qnaTypes} />
      {replies.length === 0 ? (
        <p>답변이 없습니다.</p>
      ) : (
        <ul className="space-y-4">
          {replies.map(reply => (
            <li key={reply.reply_id}>
              <Link className="block border p-4 rounded shadow-sm"
                href={`/${reply.qnapost.archived ? 'admin' : 'board'}/qna/${reply.qnapost.post_id}`}>
                {reply.qnapost.archived && (
                  <BoardTableAnsweredIndicator className="bg-slate-600">보관됨</BoardTableAnsweredIndicator>
                )}
                <QnaAnswerType isAnswered={reply.qnapost.post_isAnswered} />
                <div className="text-s text-gray-700 mb-5">
                  <p>제목: {reply.qnapost.post_title}</p>
                  <p>작성자: {reply.qnapost.author}</p>
                </div>
                <p className="text-sm text-black">{formatSeoulDate(reply.reply_upload_time, true)}</p>
                <TruncatedText>{reply.reply_content}</TruncatedText>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default QnaReplyTable

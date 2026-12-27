'use client'

import styled from 'styled-components'
import { useState } from 'react'

export const ReplyListContainer = styled.div`
  margin-bottom: 30px;
`

export const ReplyItemContainer = styled.div`
  width: 100%;
  padding: 10px;

  border-bottom: 1px solid #e0e0e0;

  @media (max-width: 767px) {
    padding: 10px 0px;
  }
`

export const ReplyItemHeader = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
`

export const ReplyItemWriter = styled.div`
  font-size: 14px;
  font-weight: 600;
`

export const ReplyItemButtons = styled.div``

export const ReplyItemContent = styled.div`
  width: 100%;
  padding: 10px;
  font-size: 14px;
  white-space: pre-line;
  word-break: break-all;

  margin-top: 15px;

  @media (max-width: 767px) {
    padding: 5px;
  }
`

export const ReplyFooterContainer = styled.div`
  display: flex;

  width: 100%;
  padding: 10px;
  gap: 20px;

  @media (max-width: 767px) {
    padding: 5px;

    gap: 10px;
  }
`

export const ReplyDate = styled.div`
  font-size: 12px;
  color: #828282;
`

export const ReplyCommentButton = styled.div`
  font-size: 12px;
  color: #828282;

  cursor: pointer;
`

export const SubReplyContainer = styled.div`
  margin-left: 30px;
  width: calc(100% - 30px));
  padding: 10px;

  @media (max-width: 767px) {
    padding: 10px 0px;
  }
`

export function useReplyThread<T extends { reply_id: number; origin_id: number | null }>(
  replies: T[], endpoint: string,
) {
  const originReplies: T[] = []
  const children = new Map<number, T[]>()
  for (const reply of replies) {
    const id = reply.origin_id
    if (id === null) originReplies.push(reply)
    else {
      const group = children.get(id) ?? []
      group.push(reply)
      children.set(id, group)
    }
  }
  const [openHandler, setOpenHandler] = useState<number>(0)

  const subReplyEditorOpenHandler = (reply_id: number) => {
    if (openHandler === reply_id) {
      setOpenHandler(0)
    } else {
      setOpenHandler(reply_id)
    }
  }

  const replyDeleteHandler = async (reply_id: number) => {
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reply_id,
        }),
      })

      if (response.ok) {
        alert('댓글이 삭제되었습니다.')
        window.location.reload()
        // Handle success, e.g., redirect or show a success message
      } else if (response.status === 401 || response.status === 403) {
        alert('권한이 없습니다.')
        // Handle errors, e.g., show an error message to the user
      } else {
        alert('서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
      }
    } catch (error: any) {
      alert('서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    }
  }

  return { originReplies, children, openHandler, subReplyEditorOpenHandler, replyDeleteHandler }
}

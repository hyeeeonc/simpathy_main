'use client'

import { useEffect, useState, useRef } from 'react'
import { useWriteSession, WriteSessionDialog } from '@/containers/auth/WriteSessionDialog'
import styled from 'styled-components'
import { Button, Textarea } from '@material-tailwind/react'

const StyledVideo = styled.div`
  margin-bottom: 20px;

  @media (max-width: 767px) {
    margin-bottom: 15px;
  }
`

interface EditorComponentProps {
  post_id?: number
  origin_id?: number | null
  content?: string
}

const QnaReplyEditor = ({ post_id, origin_id, content }: EditorComponentProps) => {
  const [contents, setContents] = useState(content ?? '')
  const { loginRequired, handleUnauthorized, closeLogin } = useWriteSession()
  const textareaContainerRef = useRef<HTMLDivElement>(null)
  const [offButton, setOffButton] = useState<boolean>(false) // 버튼 활성화 여부

  const handleResizeHeight = () => {
    if (textareaContainerRef.current) {
      const textarea = textareaContainerRef.current.querySelector('textarea')
      if (textarea) {
        textarea.style.height = 'auto' // 높이 초기화
        textarea.style.height = `${textarea.scrollHeight}px` // 내용에 맞춰 늘리기
      }
    }
  }

  const inputHandler = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContents(e.target.value)
    handleResizeHeight()
  }

  const handleSubmit = async () => {
    if (!contents.trim()) {
      alert('내용을 입력해주세요')
      return
    }

    const editing = Boolean(origin_id)
    const action = editing ? '수정' : '등록'
    setOffButton(true)
    try {
      const response = await fetch(
        editing ? '/api/reply/qna/updateReply' : '/api/reply/qna/writeReply',
        {
          method: editing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ post_id, reply_content: contents, reply_id: origin_id }),
        },
      )

      if (handleUnauthorized(response)) return
      if (response.status === 403) {
        alert('권한이 없습니다.')
        return
      }
      if (!response.ok) throw new Error('Reply submission failed')

      alert(`댓글이 ${action}되었습니다.`)
      window.location.reload()
    } catch {
      alert(`댓글 ${action}에 실패하였습니다.`)
    } finally {
      setOffButton(false)
    }
  }

  useEffect(() => {
    if (origin_id && content) {
      const timer = setTimeout(handleResizeHeight, 0)
      return () => clearTimeout(timer)
    }
  }, [content, origin_id])

  return (
    <>
      {loginRequired && <WriteSessionDialog onClose={closeLogin} />}
      <StyledVideo>
        <Textarea 
          label={origin_id ? "댓글을 수정합니다" : "댓글을 입력하세요"} 
          value={contents}
          onChange={inputHandler}
          ref={textareaContainerRef} 
          className="min-h-[100px] resize-none overflow-hidden" 
          containerProps={{
            className: "grid h-full",
          }}
        />  
      </StyledVideo>
      <Button
        onClick={handleSubmit}
        color="blue-gray"
        size="md"
        variant="outlined"
        disabled={offButton}
        fullWidth
      >
        {origin_id ? "수정하기" : "등록하기"}
      </Button>
    </>
  )
}

export default QnaReplyEditor

'use client'

import { useState } from 'react'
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
}

const ReplyEditor = ({ post_id, origin_id }: EditorComponentProps) => {
  const [contents, setContents] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { loginRequired, handleUnauthorized, closeLogin } = useWriteSession()

  const handleSubmit = async () => {
    if (!contents.trim()) {
      alert('내용을 입력해주세요')
      return
    }

    const kind = origin_id ? '답글' : '댓글'
    const route = origin_id ? 'writeSubReply' : 'writeReply'
    setSubmitting(true)
    try {
      const response = await fetch(`/api/reply/${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id, reply_content: contents, origin_id }),
      })

      if (handleUnauthorized(response)) return
      if (response.status === 403) {
        alert('댓글이 꺼져 있거나 게시판에 접근할 권한이 없습니다.')
        return
      }
      if (!response.ok) throw new Error('Reply submission failed')

      alert(`${kind}이 등록되었습니다.`)
      window.location.reload()
    } catch {
      alert(`${kind} 등록에 실패하였습니다.`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {loginRequired && <WriteSessionDialog onClose={closeLogin} />}
      <StyledVideo>
        <Textarea
          label={origin_id ? '답글을 입력하세요' : '댓글을 입력하세요'}
          value={contents}
          onChange={event => setContents(event.target.value)}
        />
      </StyledVideo>
      <Button
        onClick={handleSubmit}
        color="blue-gray"
        size="md"
        variant="outlined"
        disabled={submitting}
        fullWidth
      >
        등록하기
      </Button>
    </>
  )
}

export default ReplyEditor

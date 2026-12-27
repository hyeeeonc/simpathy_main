'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useWriteSession } from '@/containers/auth/WriteSessionDialog'
import { postForm } from './PostFields'

type Draft = {
  title: string; contents: string; boardType: number; selectedBoard: number
  qnaType: string; qnaTarget: string; selectedFiles: File[]
  makeupType?: string | null; postId?: number; deleteFiles?: number[]
}

export function usePostSubmit(draft: Draft) {
  const router = useRouter()
  const { loginRequired, closeLogin, handleUnauthorized } = useWriteSession()
  const [offButton, setBusy] = useState(false)

  async function handleSubmit() {
    if (offButton) return
    const { title, contents, selectedBoard, qnaType, qnaTarget, postId, selectedFiles, deleteFiles } = draft
    const question = draft.boardType === 1
    if (!title.trim() || title.length > 100) return alert('제목을 1~100자로 입력해 주세요.')
    if (!contents || contents === '<p><br></p>') return alert('내용을 입력해 주세요.')
    if (new TextEncoder().encode(contents).length > 65535) return alert('본문이 너무 깁니다. 내용을 줄여 주세요.')
    if (!question && !selectedBoard) return alert('게시판을 선택해 주세요.')
    if (question && (!qnaType || !qnaTarget)) return alert('질문 유형과 대상을 선택해 주세요.')

    const fields = { post_id: postId, post_title: title, post_contents: contents }
    const path = '/api/editor/' + (question ? 'qna/' : '') + (postId ? 'updatePost' : 'writePost')
    setBusy(true)
    let saved = false
    try {
      const response = await fetch(path, {
        method: postId ? 'PUT' : 'POST',
        ...(question ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...fields, post_qnatype: qnaType, post_qnatarget: qnaTarget }),
        } : {
          body: postForm({ ...fields, board_id: selectedBoard }, selectedFiles, deleteFiles),
        }),
      })
      if (handleUnauthorized(response)) return
      if (response.status === 403) return alert('이 게시판에 글을 쓸 권한이 없습니다.')
      if ([400, 413].includes(response.status)) {
        return alert(question ? '제목과 본문, 질문 유형과 대상을 확인해 주세요.' : '제목과 본문, 첨부파일 형식과 용량을 확인해 주세요.')
      }
      if ([404, 409].includes(response.status)) return alert('글이나 첨부 상태가 바뀌었습니다. 현재 내용을 확인해 주세요.')
      if (!response.ok) throw new Error()
      const { post_id, board_id } = await response.json()
      saved = true
      alert(postId ? '수정이 완료되었습니다.' : '작성이 완료되었습니다.')
      const section = question ? 'qna' : draft.makeupType ? 'makeup' : board_id
      router.push('/board/' + section + '/' + post_id)
      router.refresh()
    } catch {
      alert('저장에 실패했습니다. 작성한 내용을 확인한 후 다시 시도해 주세요.')
    } finally {
      if (!saved) setBusy(false)
    }
  }
  return { handleSubmit, offButton, loginRequired, closeLogin }
}

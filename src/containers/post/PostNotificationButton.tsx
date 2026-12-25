'use client'

import { BellIcon } from '@heroicons/react/24/outline'
import { Button } from '@material-tailwind/react'
import { useState } from 'react'

export default function PostNotificationButton({ postId }: { postId: number }) {
  const [sending, setSending] = useState(false)

  const send = async () => {
    if (sending) return
    if (!window.confirm(
      '알림을 발송하시겠습니까?'
    )) return

    setSending(true)
    try {
      const response = await fetch('/api/notifications/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId }),
      })
      if (response.status === 401) {
        alert('다시 로그인해 주세요.')
        return
      }
      if (response.status === 403) {
        alert('이 글의 알림을 보낼 권한이 없습니다.')
        return
      }
      if (!response.ok) throw new Error('Notification could not be sent')

      const { sentCount } = await response.json()
      alert(sentCount > 0
        ? `${sentCount}명에게 알림을 보냈습니다.`
        : '새로 알림을 받을 회원이 없습니다.')
    } catch {
      alert('알림을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outlined"
      className="mr-2 flex items-center gap-2"
      disabled={sending}
      onClick={send}
    >
      <BellIcon className="h-4 w-4" aria-hidden="true" />
      {sending ? '알림 보내는 중' : '알림 보내기'}
    </Button>
  )
}

'use client'

import { useEffect, useId, useRef, useState } from 'react'
import SignInForm from './SignInForm'

export function useWriteSession() {
  const [loginRequired, setLoginRequired] = useState(false)

  const handleUnauthorized = (response: Response) => {
    if (response.status !== 401) return false
    setLoginRequired(true)
    return true
  }

  return {
    loginRequired,
    handleUnauthorized,
    closeLogin: () => setLoginRequired(false),
  }
}

export function WriteSessionDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white p-6 backdrop:bg-black/50"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id={titleId} className="text-xl font-semibold">세션이 만료되었습니다</h2>
      <p className="mt-2 text-sm text-gray-700">
        작성한 내용은 이 화면에 남아 있습니다. 다시 로그인한 뒤 제출해 주세요.
      </p>
      <SignInForm onSuccess={onClose} />
      <button type="button" className="mt-3 text-sm text-gray-700 underline" onClick={onClose}>
        닫기
      </button>
    </dialog>
  )
}

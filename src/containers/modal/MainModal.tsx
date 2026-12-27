'use client'

import { useState, useEffect } from 'react'
import type { modal } from '@prisma/client'
import { Button } from '@material-tailwind/react'
import styled from 'styled-components'

const MainModalContainer = styled.div`
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
`

const MainModalContent = styled.div`
  width: 80%;
  max-width: 600px;
  background-color: white;
  border-radius: 10px;
  padding: 20px;

  max-height: 80%; /* 길어질 경우 제한 */
  overflow-y: auto; /* 스크롤 활성화 */

  @media (max-width: 767px) {
    width: 90%;
    padding: 15px 5px;
  }
`

const day = 24 * 60 * 60 * 1000

export default function MainModal({ modal, version }: { modal: modal; version: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const key = 'popup-hidden:' + version

  useEffect(() => {
    if (new Date(modal.modal_endtime).getTime() <= Date.now()) return
    try {
      if (Number(localStorage.getItem(key)) > Date.now()) return
      localStorage.removeItem(key)
    } catch {
      // Storage may be disabled in this browser.
    }
    const open = requestAnimationFrame(() => setIsOpen(true))
    const expires = new Date(modal.modal_endtime).getTime()
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      const remaining = expires - Date.now()
      if (remaining <= 0) return setIsOpen(false)
      timer = setTimeout(schedule, Math.min(remaining, 86400000))
    }
    timer = setTimeout(schedule, Math.min(Math.max(0, expires - Date.now()), 86400000))
    return () => {
      cancelAnimationFrame(open)
      clearTimeout(timer)
    }
  }, [key, modal.modal_endtime])

  function hideForDay() {
    try {
      localStorage.setItem(key, String(Date.now() + day))
    } catch {
      // Still allow dismissal in this tab.
    }
    setIsOpen(false)
  }

  if (!isOpen) return null
  return (
    <MainModalContainer onClick={() => setIsOpen(false)}>
      <MainModalContent role="dialog" aria-label="팝업 공지" onClick={event => event.stopPropagation()}>
        <div
          className="py-[20px] view ql-editor"
          dangerouslySetInnerHTML={{ __html: modal.modal_contents }}
        />
        <div className="flex items-center justify-between gap-2 border-solid border-t border-gray-200 px-2 pt-3">
          <Button variant="text" onClick={hideForDay}>하루 동안 보지 않기</Button>
          <Button variant="outlined" onClick={() => setIsOpen(false)}>닫기</Button>
        </div>
      </MainModalContent>
    </MainModalContainer>
  )
}

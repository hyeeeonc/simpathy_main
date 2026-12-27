'use client'

import { BellIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import type { NotificationFeed, NotificationItem } from '@/types/notification'
import { formatSeoulDate } from '@/utils/date'

const messages: Record<NotificationItem['kind'], string> = {
  POST: '게시판 알림',
  QNA_ANSWERED: '질문이 답변 완료 처리되었습니다',
  QNA_REOPENED: '댓글을 단 질문에 재질문이 등록되었습니다',
}

const emptyFeed: NotificationFeed = { notifications: [], unreadCount: 0 }

export default function NotificationBell() {
  const pathname = usePathname()
  const query = useSearchParams()?.toString()
  const [open, setOpen] = useState(false)
  const [feed, setFeed] = useState<NotificationFeed>(emptyFeed)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)
  const readQueue = useRef(Promise.resolve())

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      // A notification link starts its read update before navigating.
      await readQueue.current
      if (controller.signal.aborted) return
      request.current = controller

      try {
        const response = await fetch('/api/notifications', {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (response.status === 401) {
          if (!controller.signal.aborted) {
            setFeed(emptyFeed)
            setError('다시 로그인해 주세요.')
          }
          return
        }
        if (!response.ok) throw new Error('Notification feed unavailable')

        const data: NotificationFeed = await response.json()
        if (!controller.signal.aborted) {
          setFeed(data)
          setError('')
          setLoaded(true)
        }
      } catch {
        if (!controller.signal.aborted) setError('알림을 불러오지 못했습니다.')
      } finally {
        if (request.current === controller) request.current = null
      }
    }

    void load()
    return () => controller.abort()
  }, [pathname, query])

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  const markRead = (id?: number) => {
    readQueue.current = readQueue.current.then(async () => {
      try {
        const response = await fetch('/api/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(id === undefined ? { all: true } : { id }),
          keepalive: true,
        })
        if (!response.ok) throw new Error('Could not update notification')

        request.current?.abort()
        setFeed(current => {
          const markedOne = current.notifications.some(item => item.id === id && !item.read)
          return {
            notifications: current.notifications.map(item =>
              id === undefined || item.id === id ? { ...item, read: true } : item,
            ),
            unreadCount: id === undefined ? 0 : Math.max(0, current.unreadCount - Number(markedOne)),
          }
        })
        setError('')
      } catch {
        setError('읽음 상태를 저장하지 못했습니다.')
      }
    })
  }

  return (
    <div
      ref={wrapperRef}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          buttonRef.current?.focus()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={feed.unreadCount ? `알림, 읽지 않은 알림 ${feed.unreadCount}개` : '알림'}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-800 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
        onClick={() => setOpen(!open)}
      >
        <BellIcon className="h-5 w-5" aria-hidden="true" />
        {feed.unreadCount > 0 && (
          <span aria-hidden="true" className="absolute right-0 top-0 min-w-[16px] rounded-full bg-red-600 px-1 text-center text-[10px] font-semibold text-white">
            {feed.unreadCount > 99 ? '99+' : feed.unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          id={panelId}
          aria-label="알림 목록"
          className="absolute right-0 top-[calc(50%+1.5rem)] z-[1000] w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-solid border-gray-200 bg-white text-sm shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-solid border-gray-200 px-4 py-3">
            <h2 className="font-semibold text-gray-900">알림</h2>
            {feed.unreadCount > 0 && (
              <button type="button" className="text-sky-800 underline" onClick={() => markRead()}>
                모두 읽음
              </button>
            )}
          </div>
          {error && <p role="status" className="px-4 py-3 text-red-700">{error}</p>}
          {!error && !loaded && <p role="status" className="px-4 py-4 text-gray-600">알림을 불러오는 중입니다.</p>}
          {!error && loaded && feed.notifications.length === 0 && (
            <p className="px-4 py-4 text-gray-600">받은 알림이 없습니다.</p>
          )}
          <ul className="max-h-[min(24rem,60vh)] divide-y divide-solid divide-gray-200 overflow-y-auto">
            {feed.notifications.map(item => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`block px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1762b6] ${
                    item.read ? 'bg-white hover:bg-gray-50' : 'bg-[#e5f1ff] hover:bg-[#d9eaff]'
                  }`}
                  onClick={() => {
                    if (!item.read) markRead(item.id)
                    setOpen(false)
                  }}
                >
                  <span className="flex items-center justify-between gap-2 text-xs">
                    <span className={item.read ? 'text-gray-600' : 'font-medium text-[#154c8b]'}>
                      {messages[item.kind]}
                    </span>
                  </span>
                  <span className={`mt-1 block break-words ${item.read ? 'text-gray-700' : 'font-bold text-gray-900'}`}>
                    {item.title}
                  </span>
                  <time className="mt-1 block text-xs text-gray-600" dateTime={item.createdAt}>
                    {formatSeoulDate(item.createdAt, true)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

export default function BoardPagination({ page, totalPage }: { page: number; totalPage: number }) {
  const router = useRouter()
  const container = useRef<HTMLElement>(null)
  const [size, setSize] = useState(5)

  useEffect(() => {
    if (!container.current) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      // Reserve space for both arrows and leave a gap between page numbers.
      setSize(width >= 480 ? 10 : width >= 278 ? 5 : 3)
    })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [totalPage])

  if (totalPage < 1) return null
  const start = Math.floor((Math.min(page, totalPage) - 1) / size) * size + 1
  const end = Math.min(start + size - 1, totalPage)

  function go(target: number) {
    const url = new URL(window.location.href)
    url.searchParams.set('page', String(target))
    router.push(url.pathname + url.search)
  }

  const arrow = 'flex h-9 w-9 items-center justify-center rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <nav ref={container} aria-label="페이지 이동" className="flex w-full items-center justify-center gap-1 border-t border-gray-100 py-5">
      <button type="button" aria-label="이전 페이지 묶음" className={arrow} disabled={start === 1} onClick={() => go(start - 1)}>
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(n => (
        <button key={n} type="button" aria-current={page === n ? 'page' : undefined}
          className={`h-9 w-9 rounded-md text-sm tabular-nums ${page === n ? 'bg-gray-900 font-bold text-white' : 'text-gray-700 hover:bg-gray-100'}`}
          onClick={() => go(n)}>{n}</button>
      ))}
      <button type="button" aria-label="다음 페이지 묶음" className={arrow} disabled={end === totalPage} onClick={() => go(end + 1)}>
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  )
}

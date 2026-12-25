'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, IconButton } from '@material-tailwind/react'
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

  return (
    <nav ref={container} aria-label="페이지 이동" className="flex w-full items-center justify-between border-t border-blue-gray-50 py-4 mob:px-4">
      <Button type="button" aria-label="이전 페이지 묶음" variant="text" size="sm"
        className="flex items-center gap-1 px-2" disabled={start === 1} onClick={() => go(start - 1)}>
        <ChevronLeftIcon className="h-4 w-4" />
        <span className="hidden mob:inline">이전</span>
      </Button>
      <div className="flex gap-1 mob:gap-2">
        {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(n => (
          <IconButton key={n} type="button" size="sm" variant={page === n ? 'outlined' : 'text'}
            aria-current={page === n ? 'page' : undefined} onClick={() => go(n)}>
            {n}
          </IconButton>
        ))}
      </div>
      <Button type="button" aria-label="다음 페이지 묶음" variant="text" size="sm"
        className="flex items-center gap-1 px-2" disabled={end === totalPage} onClick={() => go(end + 1)}>
        <span className="hidden mob:inline">다음</span>
        <ChevronRightIcon className="h-4 w-4" />
      </Button>
    </nav>
  )
}

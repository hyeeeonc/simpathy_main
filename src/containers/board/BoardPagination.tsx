'use client'

import { useRouter } from 'next/navigation'
import { Button, CardFooter, IconButton } from '@material-tailwind/react'

const PAGES_PER_SECTION = 5

export default function BoardPagination({
  page,
  totalPage,
}: {
  page: number
  totalPage: number
}) {
  const router = useRouter()
  if (totalPage < 1) return null

  const section = Math.floor((Math.min(page, totalPage) - 1) / PAGES_PER_SECTION)
  const start = section * PAGES_PER_SECTION + 1
  const end = Math.min(start + PAGES_PER_SECTION - 1, totalPage)
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index)

  const navigatePage = (targetPage: number) => {
    const url = new URL(window.location.href)
    url.searchParams.set('page', String(targetPage))
    router.push(`${url.pathname}${url.search}`)
  }

  return (
    <CardFooter className="flex items-center justify-between border-t border-blue-gray-50 p-4">
      <Button
        disabled={start === 1}
        variant="text"
        size="sm"
        onClick={() => navigatePage(start - 1)}
      >
        &lt; 이전
      </Button>
      <div className="flex items-center gap-2">
        {pages.map(pageNumber => (
          <IconButton
            key={pageNumber}
            variant={page === pageNumber ? 'outlined' : 'text'}
            aria-current={page === pageNumber ? 'page' : undefined}
            size="sm"
            onClick={() => navigatePage(pageNumber)}
          >
            {pageNumber}
          </IconButton>
        ))}
      </div>
      <Button
        disabled={end === totalPage}
        variant="text"
        size="sm"
        onClick={() => navigatePage(end + 1)}
      >
        다음 &gt;
      </Button>
    </CardFooter>
  )
}

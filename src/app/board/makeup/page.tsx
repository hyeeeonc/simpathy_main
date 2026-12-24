import Link from 'next/link'
import { redirect } from 'next/navigation'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getMakeupAccess } from '@/services/board/makeup'
import { getPageNumber } from '@/services/board/pageNumber'
import { formatSeoulDate } from '@/utils/date'
import BoardPagination from '@/containers/board/BoardPagination'
import RequestStatus from '@/containers/makeup/RequestStatus'

export default async function MakeupPage({ searchParams }: {
  searchParams: { type?: string; page?: string; pending?: string }
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/signin?callbackUrl=/board/makeup')
  const { boards, writable, where, staff } = await getMakeupAccess(user)
  if (!boards.length) return <p className="my-20 text-center">보강 신청 게시판에 접근할 권한이 없습니다.</p>

  const size = 15
  const page = getPageNumber(searchParams.page, size)
  const selected = boards.find(board => board.makeup_type === searchParams.type)
  const pending = searchParams.pending === '1'
  const target = writable.find(board => board.board_id === selected?.board_id) ?? writable[0]
  const filter = {
    ...where,
    ...(selected && { board_id: selected.board_id }),
    ...(pending && { makeup_confirmed: false }),
  }
  const [rows, total] = await Promise.all([
    prisma.post.findMany({
      where: filter, take: size, skip: (page - 1) * size, orderBy: { post_id: 'desc' },
      select: { post_id: true, board_id: true, post_title: true, post_upload_time: true, makeup_confirmed: true, user_id: true },
    }),
    prisma.post.count({ where: filter }),
  ])

  function url(type?: string | null, onlyPending = pending) {
    const query = new URLSearchParams()
    if (type) query.set('type', type)
    if (onlyPending) query.set('pending', '1')
    return '/board/makeup' + (query.size ? '?' + query : '')
  }

  return (
    <section className="my-12 w-full">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#12344d] mob:text-3xl">보강 신청</h1>
        {target && <Link href={`/editor?board_id=${target.board_id}`}
          className="rounded-lg bg-[#144a70] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#103956]">신청하기</Link>}
      </div>
      <p className="mt-2 text-sm text-gray-600">{staff ? '신청 내용을 열어 확인 완료로 표시할 수 있습니다.' : '내 신청 내역과 확인 상태를 볼 수 있습니다.'}</p>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <nav aria-label="보강 유형" className="flex gap-1 text-sm font-medium">
          {[{ makeup_type: null }, ...boards].map(({ makeup_type }) => {
            const active = (selected?.makeup_type ?? null) === makeup_type
            return <Link key={makeup_type ?? 'all'} aria-current={active ? 'page' : undefined} href={url(makeup_type)}
              className={`rounded-lg px-3 py-2 ${active ? 'bg-[#eaf4fb] font-bold text-[#12344d]' : 'text-gray-700 hover:bg-gray-50'}`}>
              {makeup_type === 'video' ? '복습 영상' : makeup_type === 'branch' ? '타 지점' : '전체'}
            </Link>
          })}
        </nav>
        <Link className={`text-sm ${pending ? 'font-bold text-[#144a70]' : 'text-gray-600'}`}
          href={url(selected?.makeup_type, !pending)}>{pending ? '모든 상태 보기' : '확인 대기만 보기'}</Link>
      </div>
      {!rows.length && <p className="py-16 text-center text-gray-600">표시할 신청 내역이 없습니다.</p>}
      {rows.map(row => (
        <Link key={row.post_id} href={`/board/makeup/${row.post_id}`}
          className="flex items-center justify-between gap-3 border-b border-gray-100 px-1 py-4 hover:bg-gray-50 mob:px-3">
          <div className="min-w-0">
            <p className="mb-1 text-xs text-gray-600">
              <span className="mr-3 font-semibold text-[#144a70]">{boards.find(board => board.board_id === row.board_id)?.makeup_type === 'video' ? '복습 영상' : '타 지점'}</span>
              {staff && <span className="mr-3">{row.user_id}</span>}{formatSeoulDate(row.post_upload_time)}
            </p>
            <p className="truncate font-medium text-gray-900">{row.post_title}</p>
          </div>
          <RequestStatus confirmed={row.makeup_confirmed} />
        </Link>
      ))}
      <BoardPagination page={page} totalPage={Math.ceil(total / size)} />
    </section>
  )
}

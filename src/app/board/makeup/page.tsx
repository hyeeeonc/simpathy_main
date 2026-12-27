import BoardPageLayout from '@/containers/board/BoardPageLayout'
import StatusBoardTable from '@/containers/board/StatusBoardTable'
import MakeupFilters from '@/containers/makeup/MakeupFilters'
import { redirect } from 'next/navigation'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getMakeupAccess } from '@/services/board/makeup'
import { getPageNumber } from '@/services/board/pageNumber'
import { formatSeoulDate } from '@/utils/date'
import BoardPagination from '@/containers/board/BoardPagination'
import RequestStatus from '@/containers/makeup/RequestStatus'

export default async function MakeupPage({ searchParams: query }: {
  searchParams: Promise<{ type?: string; page?: string; pending?: string }>
}) {
  const searchParams = await query
  const user = await getCurrentUser()
  if (!user) redirect('/signin?callbackUrl=/board/makeup')
  const { boards, writable, where } = await getMakeupAccess(user)
  if (!boards.length) return <p className="w-full text-center text-xl font-bold mb-[100px]">보강 신청 게시판에 접근할 권한이 없습니다.</p>

  const size = 15
  const page = getPageNumber(searchParams.page, size)
  const selected = boards.find(board => board.makeup_type === searchParams.type)
  const pending = searchParams.pending === '1'
  const target = selected ? writable.find(board => board.board_id === selected.board_id) : writable[0]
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

  const types = new Map(boards.map(board => [board.board_id, board.makeup_type]))
  return (
    <BoardPageLayout title="보강 신청">
      <MakeupFilters
        types={boards.flatMap(board => board.makeup_type ? [board.makeup_type] : [])}
        type={selected?.makeup_type ?? ''}
        pending={pending}
        boardId={target?.board_id}
      />
      {rows.length ? (
        <StatusBoardTable rows={rows.map(row => ({
          id: row.post_id,
          href: `/board/makeup/${row.post_id}`,
          status: <RequestStatus confirmed={row.makeup_confirmed} />,
          prefix: types.get(row.board_id) === 'video' ? '[복습 영상]' : '[타 지점]',
          title: row.post_title,
          author: row.user_id,
          date: formatSeoulDate(row.post_upload_time),
        }))} />
      ) : (
        <div className="w-full text-center text-xl font-bold mb-[100px]">표시할 신청 내역이 없습니다.</div>
      )}
      <BoardPagination page={page} totalPage={Math.ceil(total / size)} />
    </BoardPageLayout>
  )
}

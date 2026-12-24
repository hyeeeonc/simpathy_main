import { getBoardPermissions, getMembershipLevel } from '@/services/grades'
import { getQnaTypes } from '@/services/board/qnaTypes'
import { getSiteContent } from '@/services/siteSettings'
import getCurrentUser from '@/services/getCurrentUser'
import prisma from '@/libs/prisma'
import dynamic from 'next/dynamic'

const EditorComponent = dynamic(
  () => import('@/containers/editor/EditoerComponent'),
  { ssr: false },
)

const Editor = async (props: any) => {
  const currentUser = await getCurrentUser()
  if (!currentUser || (await getMembershipLevel(currentUser.grade_id)) >= 6) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const permissions = await getBoardPermissions(currentUser.grade_id)
  const [userBoards, content, qnaTypes] = await Promise.all([
    prisma.board.findMany({ where: permissions.where('board_write_auth') }),
    getSiteContent(),
    getQnaTypes(),
  ])

  const requestedId = Number(props.searchParams.board_id)
  const selected = userBoards.find(board => board.board_id === requestedId)
  if (requestedId > 0 && !selected) return <div>작성 권한이 없습니다.</div>
  const makeup = Boolean(selected?.makeup_type)
  const boards = userBoards.filter(board => makeup
    ? board.makeup_type && permissions.allows(board.board_read_auth)
    : !board.makeup_type)
  if (selected && !boards.includes(selected)) return <div>신청 권한이 없습니다.</div>

  return (
    <div>
      <h1 className="w-full text-3xl font-bold mt-20 mb-[50px]">{makeup ? '보강 신청' : '글 쓰기'}</h1>
      <EditorComponent
        key={selected?.board_id ?? 0}
        qnaTypes={qnaTypes}
        notices={content.notices}
        board_id={selected?.board_id ?? 0}
        boards={boards}
      />
    </div>
  )
}

export default Editor

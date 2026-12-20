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
  const [userBoards, branches, content, qnaTypes] = await Promise.all([
    prisma.board.findMany({ where: permissions.where('board_write_auth') }),
    prisma.branch.findMany(),
    getSiteContent(),
    getQnaTypes(),
  ])

  const boardParamHandler = () => {
    const board = props.searchParams.board_id
    if (!/^\d+$/.test(board) || board === undefined || board === null) return 0
    else if (Number(board) < 1) return 0

    const boardExists = userBoards.some(
      userBoard => userBoard.board_id === Number(board),
    )
    if (!boardExists) return 0
    return Number(board)
  }


  return (
    <div>
      <div className="w-full text-3xl font-bold mt-20 mb-[50px]">글 쓰기</div>
      <EditorComponent
        qnaTypes={qnaTypes}
        notices={content.notices}
        grade_id={currentUser?.grade_id}
        board_id={boardParamHandler()}
        boards={userBoards}
        branches={branches}
      />
    </div>
  )
}

export default Editor

import { boardMenuOrder } from '@/services/board/boardOrder'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { getBoardPermissions, getGrades } from '@/services/grades'
import { getQnaTypes } from '@/services/board/qnaTypes'
import { getSiteContent } from '@/services/siteSettings'
import getCurrentUser from '@/services/getCurrentUser'
import prisma from '@/libs/prisma'
import EditorComponent from '@/containers/editor/EditoerComponent'

const Editor = async (props: any) => {
  const currentUser = await getCurrentUser()
  if (!currentUser) return <div>로그인이 필요합니다.</div>
  const grades = getGrades()
  const [permissions, qna] = await Promise.all([
    getBoardPermissions(currentUser.grade_id, grades), getQnaAccess(currentUser.grade_id, grades),
  ])

  const [userBoards, content, qnaTypes] = await Promise.all([
    prisma.board.findMany({ where: permissions.where('board_write_auth'), orderBy: boardMenuOrder }),
    getSiteContent(),
    getQnaTypes(),
  ])

  const requestedId = Number((await props.searchParams).board_id)
  const selected = userBoards.find(board => board.board_id === requestedId)
  if (requestedId > 0 && !selected) return <div>작성 권한이 없습니다.</div>
  const makeup = Boolean(selected?.makeup_type)
  const boards = userBoards.filter(board => Boolean(board.makeup_type) === makeup)

  if (!boards.length && !qna.write) return <div>작성 권한이 없습니다.</div>

  return (
    <div>
      <h1 className="w-full text-3xl font-bold mt-20 mb-[50px]">{makeup ? '보강 신청' : '글 쓰기'}</h1>
      <EditorComponent
        key={selected?.board_id ?? 0}
        canWriteQna={qna.write}
        qnaTypes={qnaTypes}
        notices={content.notices}
        board_id={selected?.board_id ?? 0}
        boards={boards}
      />
    </div>
  )
}

export default Editor

import { getBoardPermissions, getMembershipLevel } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import { getQnaTypes } from '@/services/board/qnaTypes'
import { getSiteContent } from '@/services/siteSettings'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import dynamic from 'next/dynamic'

const EditorComponent = dynamic(
  () => import('@/containers/editor/UpdateEditorComponent'),
  { ssr: false },
)

const PostUpdatePage = async (props: any) => {
  const post_id = Number(props.params.postid)
  const board_type = Number(props.params.boadtype)
  const currentUser = await getCurrentUser()
  const currentFiles = await prisma.file.findMany({
    where: { post_id },
  })

  const currentPost: any =
    board_type === 0
      ? await prisma.post.findUnique({
          where: { post_id },
        })
      : board_type === 1
      ? await prisma.qnapost.findUnique({
          where: { post_id, ...activeQuestionWhere },
        })
      : board_type === 2
      ? await prisma.branchpost.findUnique({
          where: { post_id },
        })
      : null

  if (!currentPost) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        존재하지 않는 게시물입니다.
      </div>
    )
  } else {
    currentPost.files = currentFiles
  }

  if (
    !currentUser ||
    currentUser.grade_id === undefined ||
    (await getMembershipLevel(currentUser.grade_id)) >= 6 ||
    currentPost.user_id !== currentUser.user_id
  ) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        권한이 없습니다.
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

  let boardId = 0
  if (board_type === 0) {
    boardId = currentPost.board_id
    if (!userBoards.some(board => board.board_id === boardId)) return <div>수정 권한이 없습니다.</div>
  }

  return (
    <div>
      <div className="w-full text-3xl font-bold mt-20 mb-[50px]">수정하기</div>
      <EditorComponent
        qnaTypes={qnaTypes}
        qnaNotice={content.notices.qna}
        grade_id={currentUser?.grade_id}
        board_id={boardId}
        boards={userBoards}
        branches={branches}
        post={currentPost}
        board_type={board_type}
      />
    </div>
  )
}

export default PostUpdatePage

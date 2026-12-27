import { isId } from '@/services/access'
import { safeHtml } from '@/services/richText'
import { boardMenuOrder } from '@/services/board/boardOrder'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { notFound } from 'next/navigation'
import { getBoardPermissions } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import { getQnaTypes } from '@/services/board/qnaTypes'
import { getSiteContent } from '@/services/siteSettings'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import EditorComponent from '@/containers/editor/UpdateEditorComponent'

const PostUpdatePage = async (props: any) => {
  const post_id = Number((await props.params).postid)
  const board_type = Number((await props.params).boadtype)
  if (![0, 1].includes(board_type) || !isId(post_id)) notFound()
  const currentUser = await getCurrentUser()
  const currentPost: any =
    board_type === 0
      ? await prisma.post.findUnique({
          where: { post_id },
        })
      : board_type === 1
      ? await prisma.qnapost.findUnique({
          where: { post_id, ...activeQuestionWhere },
        })
      : null

  if (!currentPost) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        존재하지 않는 게시물입니다.
      </div>
    )

  }

  if (
    !currentUser ||
    (board_type === 1 && !(await getQnaAccess(currentUser.grade_id)).write) ||
    currentPost.user_id !== currentUser.user_id
  ) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        권한이 없습니다.
      </div>
    )
  }

  const permissions = await getBoardPermissions(currentUser.grade_id)
  const [userBoards, content, qnaTypes] = await Promise.all([
    prisma.board.findMany({ where: permissions.where('board_write_auth'), orderBy: boardMenuOrder }),
    getSiteContent(),
    getQnaTypes(),
  ])

  let boardId = 0
  if (board_type === 0) {
    boardId = currentPost.board_id
    const selected = userBoards.find(board => board.board_id === boardId)
    if (!selected || currentPost.makeup_confirmed) {
      return <div>수정 권한이 없습니다.</div>
    }
  }

  currentPost.files = board_type === 0 ? await prisma.file.findMany({
    where: { post_id }, select: { file_id: true, file_name: true },
  }) : []
  currentPost.post_contents = safeHtml(currentPost.post_contents)
  return (
    <div>
      <div className="w-full text-3xl font-bold mt-20 mb-[50px]">수정하기</div>
      <EditorComponent
        qnaTypes={qnaTypes}
        qnaNotice={content.notices.qna}
        board_id={boardId}
        boards={userBoards.filter(board => !board.makeup_type || board.board_id === boardId)}
        post={currentPost}
        board_type={board_type}
      />
    </div>
  )
}

export default PostUpdatePage

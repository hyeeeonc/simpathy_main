import { notFound } from 'next/navigation'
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
  if (![0, 1].includes(board_type) || !Number.isSafeInteger(post_id) || post_id < 1) notFound()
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
  const [userBoards, content, qnaTypes] = await Promise.all([
    prisma.board.findMany({ where: permissions.where('board_write_auth') }),
    getSiteContent(),
    getQnaTypes(),
  ])

  let boardId = 0
  if (board_type === 0) {
    boardId = currentPost.board_id
    const selected = userBoards.find(board => board.board_id === boardId)
    if (!selected || currentPost.makeup_confirmed || (selected.makeup_type && !permissions.allows(selected.board_read_auth))) {
      return <div>수정 권한이 없습니다.</div>
    }
  }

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

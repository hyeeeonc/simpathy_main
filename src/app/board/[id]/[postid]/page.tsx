import { notFound, redirect } from 'next/navigation'
import { getBoardPermissions } from '@/services/grades'
import ReplyEditor from '@/containers/editor/ReplyEditor'
import 'react-quill/dist/quill.snow.css'
import '../../../../styles/post.css'

import PostLayout from '@/containers/post/PostLayout'
import { PostDeleteButton, PostNoticeButton } from '@/containers/post/PostUtil'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import PostUserName from '@/containers/post/PostUserName'
import PostNotificationButton from '@/containers/post/PostNotificationButton'
import ReplyList from '@/containers/post/ReplyList'

const PostPage = async (props: any) => {
  const post_id = Number(props.params.postid)
  const board_id = Number(props.params.id)
  if (![board_id, post_id].every(id => Number.isSafeInteger(id) && id > 0)) notFound()
  const currentUser = await getCurrentUser()
  const currentBoard = await prisma.board.findUnique({ where: { board_id } })
  if (!currentBoard) notFound()
  const permissions = currentUser ? await getBoardPermissions(currentUser.grade_id) : null
  if (!currentUser || !permissions?.allows(currentBoard.board_read_auth)) {
    return <div>권한이 없습니다.</div>
  }
  if (currentBoard.makeup_type) redirect(`/board/makeup/${post_id}`)

  const currentPost = await prisma.post.findUnique({
    where: { post_id, board_id, user_id: { not: '(알 수 없음)' } },
    include: {
      file: true,
      reply: currentBoard.comments_enabled && { orderBy: { reply_upload_time: 'asc' } },
    },
  })
  if (!currentPost) notFound()

  return (
    <>
      <PostLayout
        boardName={currentBoard.board_name}
        boardHref={`/board/${board_id}`}
        title={currentPost.post_title}
        author={<PostUserName user_id={currentPost.user_id} />}
        date={currentPost.post_upload_time}
        files={currentPost.file}
        contents={currentPost.post_contents}
      >
        {currentBoard.comments_enabled && (
          <>
            <div className="text-sky-800 text-xl font-bold my-[20px]">댓글</div>
            <ReplyList
              user={currentUser}
              replies={currentPost.reply}
              post_id={post_id}
            />
            <ReplyEditor post_id={post_id} origin_id={null} />
          </>
        )}
      </PostLayout>
      <div className="flex flex-wrap justify-end items-center gap-y-2 w-full my-[20px]">
        {currentUser.grade_id === 1 && (
          <PostNoticeButton
            post_id={post_id}
            board_id={board_id}
            isNotice={currentPost.isNotice}
          />
        )}
        {currentUser.grade_id === 1 && currentPost.user_id === currentUser.user_id && (
          <PostNotificationButton postId={post_id} />
        )}
        {(currentPost.user_id === currentUser?.user_id ||
          currentUser.grade_id === 1) && (
          <>
            <PostDeleteButton
              can_edit={currentPost.user_id === currentUser?.user_id}
              board_type={0}
              post_id={post_id}
              board_id={board_id}
            />
          </>
        )}
      </div>
    </>
  )
}

export default PostPage

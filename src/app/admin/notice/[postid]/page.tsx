import { notFound } from 'next/navigation'
import { isId } from '@/services/access'
import { isStaff } from '@/services/gradeLabels'
import { safeHtml } from '@/services/richText'
import { formatSeoulDate } from '@/utils/date'
import '../../../../styles/post.css'

import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import PostUserName from '@/containers/post/PostUserName'
import ReplyList from '@/containers/post/ReplyList'
import FileList from '@/containers/post/FileList'

const PostPage = async (props: any) => {
  const post_id = Number((await props.params).postid)
  if (!isId(post_id)) notFound()
  const board_id = 13
  const currentUser = await getCurrentUser()
  const currentPost = await prisma.post.findUnique({
    where: { post_id },
  })

  const currentBoard = await prisma.board.findUnique({
    where: { board_id },
  })

  const currentReply = currentBoard?.comments_enabled ? await prisma.reply.findMany({
    where: { post_id },
    orderBy: {
      reply_upload_time: 'asc',
    },
  }) : []

  const currentFiles = await prisma.file.findMany({
    where: { post_id },
  })

  if (!currentPost || currentPost.board_id !== board_id || !currentBoard) {
    return <div>존재하지 않는 게시물입니다.</div>
  }

  if (
    !currentUser ||
    currentUser.grade_id === undefined ||
    !isStaff(currentUser.grade_id)
  ) {
    return <div>권한이 없습니다.</div>
  }

  const formattedDate = formatSeoulDate(currentPost.post_upload_time, true)

  return (
    <>
      <div className="w-full rounded-[5px] md:border-solid md:border md:border-gray-300 md:p-6">

        <div className="w-full mt-[20px] mb-[20px] border-solid border-b border-b-gray-300">
          <div className="text-sky-800 text-3xl font-bold mb-[40px]">
            {currentPost.post_title}
          </div>
          <div className="flex justify-end">
            <div className="text-sky-800 text-sm mb-[10px] text-right">
              <PostUserName user_id={currentPost.user_id} />
              <p className="text-gray-500">{formattedDate}</p>
            </div>
          </div>

          {/* <div className="text-sky-800 text-2xl font-bold mb-[100px]"></div> */}
        </div>
        <FileList files={currentFiles} />
        <div
          className="border-solid border-b border-b-gray-300 py-[20px] view ql-editor"
          dangerouslySetInnerHTML={{ __html: safeHtml(currentPost.post_contents) }}
        />

        {currentBoard.comments_enabled && (
          <>
            <div className="text-sky-800 text-xl font-bold my-[20px]">댓글</div>
            <ReplyList readOnly user={currentUser} replies={currentReply} post_id={post_id} />
          </>
        )}
      </div>
    </>
  )
}

export default PostPage

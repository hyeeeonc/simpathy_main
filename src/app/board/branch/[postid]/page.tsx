import { getMembershipLevel } from '@/services/grades'
import { formatSeoulDate } from '@/utils/date'
import ReplyEditor from '@/containers/editor/ReplyEditor'
import 'react-quill/dist/quill.snow.css'
import '../../../../styles/post.css'

import BoardTable from '@/containers/board/BoardTable'
import Breadcrumb from '@/containers/post/Breadcrumb'
import { PostDeleteButton, PostNoticeButton } from '@/containers/post/PostUtil'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import PostUserName from '@/containers/post/PostUserName'
import ReplyList from '@/containers/post/ReplyList'
import FileList from '@/containers/post/FileList'
import { BranchPostDeleteButton } from '@/containers/post/BranchPostUtil'
import BranchBreadcrumb from '@/containers/post/BranchBreadcrumb'

const PostPage = async (props: any) => {
  const post_id = Number(props.params.postid)
  const currentUser = await getCurrentUser()
  const currentPost = await prisma.branchpost.findUnique({
    where: { post_id },
  })

  const currentFiles = await prisma.branchfile.findMany({
    where: { post_id },
  })

  if (!currentPost) {
    return <div>존재하지 않는 게시물입니다.</div>
  }

  if (
    !currentUser ||
    currentUser.grade_id === undefined ||
    (await getMembershipLevel(currentUser.grade_id)) >= 4 ||
    (currentUser.branch_id != 1 &&
      currentUser.branch_id !== currentPost.branch_id)
  ) {
    return <div>권한이 없습니다.</div>
  }

  const formattedDate = formatSeoulDate(currentPost.post_upload_time, true)

  return (
    <>
      <div className="w-full rounded-[5px] md:border-solid md:border md:border-gray-300 md:p-6">
        <BranchBreadcrumb />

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
          dangerouslySetInnerHTML={{ __html: currentPost.post_contents }}
        />
        {/* <div className="text-sky-800 text-xl font-bold my-[20px]">댓글</div>
        <ReplyList
          user={currentUser}
          replies={currentReply}
          post_id={post_id}
        />
        <ReplyEditor post_id={post_id} origin_id={null} /> */}
      </div>
      <div className="flex justify-end items-center w-full my-[20px]">
        {currentUser.grade_id === 1 && (
          <>
            <BranchPostDeleteButton post_id={post_id} />
          </>
        )}
      </div>
    </>
  )
}

export default PostPage

import { notFound } from 'next/navigation'
import { isId } from '@/services/access'
import { isStaff } from '@/services/gradeLabels'
import { safeHtml } from '@/services/richText'
import { formatQnaAuthor, qnaAuthorSelect } from '@/services/board/qnaAuthor'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { redirect } from 'next/navigation'
import { isArchivedQuestion } from '@/services/board/qnaArchive'
import { getSiteContent } from '@/services/siteSettings'
import { formatSeoulDate } from '@/utils/date'
import ReplyEditor from '@/containers/editor/ReplyEditor'
import '../../../../styles/post.css'

import Breadcrumb from '@/containers/post/Breadcrumb'
import { PostDeleteButton, PostNoticeButton } from '@/containers/post/PostUtil'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import PostUserName from '@/containers/post/PostUserName'
import ReplyList from '@/containers/post/ReplyList'
import FileList from '@/containers/post/FileList'
import QnaBreadcrumb from '@/containers/post/QnaBreadcrumb'
import {
  QnaAnsweredButton,
  QnaReansweredButton,
} from '@/containers/post/QnaUtil'
import QnaReplyList from '@/containers/post/QnaReplyList'
import QnaReplyEditor from '@/containers/editor/QnaReplyEditor'
import QnaNotice from '@/containers/post/QnaNotice'
import { Button } from '@/components/ui/button'
import { ReserveButton } from '@/components/ui/reserve-button'
import { useRouter } from 'next/navigation'

export const dynamic = 'force-dynamic'

const PostPage = async (props: any) => {
  const post_id = Number((await props.params).postid)
  if (!isId(post_id)) notFound()
  const currentUser = await getCurrentUser()
  if (!currentUser) return <div>로그인이 필요합니다.</div>
  const access = await getQnaAccess(currentUser.grade_id)
  if (!access.read) return <div>권한이 없습니다.</div>
  const currentPost = await prisma.qnapost.findUnique({
    where: { post_id },
    include: { user: { select: qnaAuthorSelect } },
  })

  if (!currentPost) return <div>존재하지 않는 게시물입니다.</div>
  if (isArchivedQuestion(currentPost)) {
    if (isStaff(currentUser.grade_id)) redirect(`/admin/qna/${post_id}`)
    return <div>보관된 질문입니다.</div>
  }

  // 예약자 정보 가져오기
  let reserveUserName = ''
  if (currentPost?.reserve_user_id) {
    const reserveUser = await prisma.user.findUnique({
      where: { user_id: currentPost.reserve_user_id },
      select: { user_name: true },
    })
    reserveUserName = reserveUser?.user_name || ''
  }

  const author = formatQnaAuthor(currentPost.user_id, currentPost.user)
  const currentReply = await prisma.qnareply.findMany({
    where: { post_id },
    orderBy: { reply_upload_time: 'asc' },
    include: { user: { select: qnaAuthorSelect } },
  })

  const updatedReplies = currentReply.map(({ user, user_id, ...reply }) => ({
    ...reply,
    author: formatQnaAuthor(user_id, user),
    isOwn: currentUser.user_id === user_id,
  }))

  const formattedDate = formatSeoulDate(currentPost.post_upload_time, true)

  const renderReplyEditor = () => {
    // grade_id가 3 이상인 경우
    if (!isStaff(currentUser.grade_id)) {
      return <QnaReplyEditor post_id={post_id} origin_id={null} />
    } else {
      // 답변 대기 중이고 예약이 없는 경우
      if ((currentPost.post_isAnswered === 0 || currentPost.post_isAnswered === 2) && !currentPost.reserve_user_id) {
        return (
          <div className="flex justify-center items-center p-0 border rounded-lg bg-gray-100 w-full mx-auto h-16">
            <ReserveButton post_id={post_id} type="reserve" className="h-full">
              예약하기
            </ReserveButton>
          </div>
        )
      }

      // 예약자가 있고 현재 사용자가 예약자인 경우
      if (currentPost.reserve_user_id === currentUser.user_id) {
        return (
        <>
          <QnaReplyEditor post_id={post_id} origin_id={null} />
          <ReserveButton
            post_id={post_id}
            type="cancel"
            className="mt-4 bg-red-300 text-white hover:bg-red-700 active:bg-red-800 transition-colors"
          >
            예약 취소하기
          </ReserveButton>
        </>
        )
      }

      // 예약자가 있고 현재 사용자가 예약자가 아닌 경우
      if (currentPost.reserve_user_id && currentPost.reserve_user_id !== currentUser.user_id) {
        if (currentUser.grade_id === 1) {
          return (
            <div className="flex justify-center items-center p-4 border rounded-lg bg-gray-50 w-fit mx-auto">
              <div className="flex flex-col items-center gap-2">
                <p className="text-gray-600">현재 {reserveUserName}님이 답변 예약중입니다.</p>
                <ReserveButton
                  post_id={post_id}
                  type="cancel"
                  className="bg-red-600 text-white hover:bg-red-700 active:bg-red-800 transition-colors"
                >
                  예약 취소하기
                </ReserveButton>
              </div>
            </div>
          )
        } else if (currentUser.grade_id === 2) {
          return (
            <div className="flex justify-center items-center p-4 border rounded-lg bg-gray-50 w-fit mx-auto">
              <p className="text-gray-600">현재 {reserveUserName}님이 답변을 예약중입니다.</p>
            </div>
          )
        }
      }
    }

    return <QnaReplyEditor post_id={post_id} origin_id={null} />
  }

  return (
    <>
      <div className="w-full rounded-[5px] md:border-solid md:border md:border-gray-300 md:p-6">
        <QnaBreadcrumb isAdmin={false} />

        <div className="w-full mt-[20px] mb-[20px] border-solid border-b border-b-gray-300">
          <div className="text-sky-800 text-3xl font-bold mb-[40px]">
            <span style={{ fontWeight: 'bold' }}>
              &#91;
              {currentPost?.post_qnatype}
              &#93;&#91;
              {currentPost?.post_qnatarget}
              &#93;
            </span>
            {currentPost.post_title}
          </div>
          <div className="flex justify-end">
            <div className="text-sky-800 text-sm mb-[10px] text-right">
              <p className="font-bold">{author}</p>

              <p className="text-gray-500">{formattedDate}</p>
            </div>
          </div>

          {/* <div className="text-sky-800 text-2xl font-bold mb-[100px]"></div> */}
        </div>
        <QnaNotice text={(await getSiteContent()).notices.qna} />
        <div
          className="border-solid border-b border-b-gray-300 py-[20px] view ql-editor"
          dangerouslySetInnerHTML={{ __html: safeHtml(currentPost.post_contents) }}
        />
        <div className="text-sky-800 text-xl font-bold my-[20px]">답변</div>
        <QnaReplyList
          user={currentUser}
          readOnly={!access.write}
          replies={updatedReplies}
          post_id={post_id}
        />
        {access.write && renderReplyEditor()}
      </div>
      <div className="flex justify-end items-center w-full my-[20px]">
        {access.write && isStaff(currentUser.grade_id) && <QnaAnsweredButton post_id={post_id} />}
        {access.write && currentUser.user_id === currentPost.user_id &&
          currentPost.post_isAnswered === 1 && (
            <QnaReansweredButton post_id={post_id} />
          )}
        {access.write && currentPost.user_id === currentUser?.user_id && (
          <>
            <PostDeleteButton
              can_edit={currentPost.user_id === currentUser?.user_id}
              board_type={1}
              post_id={post_id}
              board_id={0}
            />
          </>
        )}
        {currentUser.grade_id === 1 && (
          <>
            <PostDeleteButton
              can_edit={false}
              qna_can_delete={currentUser.grade_id === 1}
              board_type={1}
              post_id={post_id}
              board_id={0}
            />
          </>
        )}
      </div>
    </>
  )
}

export default PostPage

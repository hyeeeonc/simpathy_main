import { getQnaAccess } from '@/services/board/qnaAccess'
import { redirect } from 'next/navigation'
import { isArchivedQuestion } from '@/services/board/qnaArchive'
import { getSiteContent } from '@/services/siteSettings'
import { formatSeoulDate } from '@/utils/date'
import ReplyEditor from '@/containers/editor/ReplyEditor'
import 'react-quill/dist/quill.snow.css'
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
  const post_id = Number(props.params.postid)
  const currentUser = await getCurrentUser()
  if (!currentUser) return <div>로그인이 필요합니다.</div>
  const access = await getQnaAccess(currentUser.grade_id)
  if (!access.read) return <div>권한이 없습니다.</div>
  const currentPost = await prisma.qnapost.findUnique({
    where: { post_id },
    include: {
      user: {
        select: {
          user_name: true,
          grade_id: true,
        },
      },
    },
  }) as {
    post_id: number
    user_id: string
    post_title: string
    post_contents: string
    post_qnatype: string
    post_qnatarget: string
    post_isAnswered: number
    post_upload_time: Date
    post_update_time: Date | null
    reserve_user_id: string | null
    is_archived: boolean
    user: {
      user_name: string
      grade_id: number
    }
  }

  if (currentPost && isArchivedQuestion(currentPost)) {
    if (currentUser && currentUser.grade_id <= 2) redirect(`/admin/qna/${post_id}`)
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

  let modifiedAuthor = ''

  // `user_name`과 `user_id` 수정 로직
  if (currentPost && currentPost.user) {
    const { user_id, user } = currentPost

    // `user`가 존재하고 `user_id`가 null이 아닌지 체크
    if (user.grade_id >= 3 && user_id !== null) {
      const { user_name } = user

      // `user_name`의 두 번째 글자를 '*'로 교체
      let modifiedUserName = user_name
      if (user_name.length === 4) {
        // 마지막 글자가 숫자 또는 영어인 경우
        const lastChar = user_name[user_name.length - 1]
        if (/[0-9A-Za-z]/.test(lastChar)) {
          modifiedUserName = user_name[0] + '*' + user_name.slice(2)
        } else {
          // 한글 이름인 경우
          modifiedUserName = user_name.slice(0, 2) + '*' + user_name.slice(3)
        }
      } else if (user_name === '(알 수 없음)') {
        modifiedUserName = user_name
      } else if (user_name.length > 1) {
        // 일반적인 경우 (두 번째 글자를 *)
        modifiedUserName = user_name[0] + '*' + user_name.slice(2)
      }

      // `user_id`에서 기존 `user_name`을 수정된 `user_name`으로 교체
      modifiedAuthor = user_id.replace(user_name, modifiedUserName)

      // // 수정된 결과 반영
      // currentPost.user_id = modifiedUserId
      // currentPost.user.user_name = modifiedUserName // `user_name`도 수정된 값을 반영
    }
  }

  if (!currentPost) {
    return <div>존재하지 않는 게시물입니다.</div>
  }

  const currentReply = await prisma.qnareply.findMany({
    where: { post_id },
    orderBy: {
      reply_upload_time: 'asc',
    },
    include: {
      user: {
        select: {
          user_name: true,
          grade_id: true,
        },
      },
    },
  })

  // `user_name`과 `user_id` 수정 로직
  const updatedReplies = currentReply.map(reply => {
    const { user_id, user } = reply

    if (user && user.grade_id >= 3) {
      const { user_name } = user

      // `user_name`의 두 번째 글자를 '*'로 교체
      let modifiedUserName = user_name
      if (user_name.length === 4) {
        // 마지막 글자가 숫자 또는 영어인 경우
        const lastChar = user_name[user_name.length - 1]
        if (/[0-9A-Za-z]/.test(lastChar)) {
          modifiedUserName = user_name[0] + '*' + user_name.slice(2)
        } else {
          // 한글 이름인 경우
          modifiedUserName = user_name.slice(0, 2) + '*' + user_name.slice(3)
        }
      } else if (user_name === '(알 수 없음)') {
        modifiedUserName = user_name
      } else if (user_name.length > 1) {
        // 일반적인 경우 (두 번째 글자를 *)
        modifiedUserName = user_name[0] + '*' + user_name.slice(2)
      }

      // `user_id`에서 기존 `user_name`을 수정된 `user_name`으로 교체
      const modifiedUserId = user_id
        ? user_id.replace(user_name, modifiedUserName)
        : ''

      // 결과 반환
      return {
        ...reply,
        author: modifiedUserId,
        user: {
          ...user,
          user_name: modifiedUserName, // `user_name`도 수정된 값을 반영
        },
      }
    }

    // 조건을 만족하지 않으면 원본 데이터 유지
    return {
      ...reply,
      author: user_id,
    }
  })

  const formattedDate = formatSeoulDate(currentPost.post_upload_time, true)

  const renderReplyEditor = () => {
    // grade_id가 3 이상인 경우
    if (currentUser.grade_id > 2) {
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
              <p className="font-bold">{modifiedAuthor}</p>

              <p className="text-gray-500">{formattedDate}</p>
            </div>
          </div>

          {/* <div className="text-sky-800 text-2xl font-bold mb-[100px]"></div> */}
        </div>
        <QnaNotice text={(await getSiteContent()).notices.qna} />
        <div
          className="border-solid border-b border-b-gray-300 py-[20px] view ql-editor"
          dangerouslySetInnerHTML={{ __html: currentPost.post_contents }}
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
        {access.write && currentUser.grade_id <= 2 && <QnaAnsweredButton post_id={post_id} />}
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
        {currentUser.grade_id <= 1 && (
          <>
            <PostDeleteButton
              can_edit={false}
              qna_can_delete={currentUser.grade_id <= 1}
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

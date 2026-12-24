import { notFound } from 'next/navigation'
import 'react-quill/dist/quill.snow.css'
import '@/styles/post.css'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getMakeupAccess } from '@/services/board/makeup'
import { getSiteContent } from '@/services/siteSettings'
import { AbsenceReviewVideoNotice, AbsenceMakeupClassNotice } from '@/containers/post/AbsenceNotice'
import { PostDeleteButton } from '@/containers/post/PostUtil'
import PostLayout from '@/containers/post/PostLayout'
import RequestStatus from '@/containers/makeup/RequestStatus'
import ConfirmRequest from '@/containers/makeup/ConfirmRequest'

export default async function MakeupDetail({ params }: { params: { postid: string } }) {
  const post_id = Number(params.postid)
  const user = await getCurrentUser()
  if (!user || !Number.isSafeInteger(post_id) || post_id < 1) notFound()

  const { where, staff, writable } = await getMakeupAccess(user)
  const post = await prisma.post.findFirst({
    where: { ...where, post_id },
    include: { board: { select: { makeup_type: true } }, file: true },
  })
  if (!post) notFound()

  const video = post.board.makeup_type === 'video'
  const own = post.user_id === user.user_id
  const canEdit = own && !post.makeup_confirmed && writable.some(board => board.board_id === post.board_id)
  return (
    <>
      <PostLayout
        boardName="보강 신청"
        boardHref="/board/makeup"
        title={`[${video ? '복습 영상' : '타 지점'}]${post.post_title}`}
        author={<p className="font-bold">{post.user_id}</p>}
        date={post.post_upload_time}
        files={post.file}
        contents={post.post_contents}
        status={<RequestStatus confirmed={post.makeup_confirmed} />}
        notice={video
          ? <AbsenceReviewVideoNotice text={(await getSiteContent()).notices.reviewVideo} />
          : <AbsenceMakeupClassNotice />}
      />
      <div className="flex flex-wrap justify-end items-center gap-y-2 w-full my-[20px]">
        {staff && !post.makeup_confirmed && <ConfirmRequest postId={post_id} />}
        {((own && !post.makeup_confirmed) || user.grade_id === 1) && (
          <PostDeleteButton board_type={0} board_id={post.board_id} post_id={post_id} can_edit={canEdit} returnPath="/board/makeup" />
        )}
      </div>
    </>
  )
}

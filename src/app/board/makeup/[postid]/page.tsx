import Link from 'next/link'
import { notFound } from 'next/navigation'
import 'react-quill/dist/quill.snow.css'
import '@/styles/post.css'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getMakeupAccess } from '@/services/board/makeup'
import { getSiteContent } from '@/services/siteSettings'
import { formatSeoulDate } from '@/utils/date'
import { AbsenceReviewVideoNotice, AbsenceMakeupClassNotice } from '@/containers/post/AbsenceNotice'
import { PostDeleteButton } from '@/containers/post/PostUtil'
import FileList from '@/containers/post/FileList'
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
    <article className="my-12 w-full">
      <Link className="text-sm font-semibold text-[#144a70]" href="/board/makeup">← 보강 신청 목록</Link>
      <header className="mb-5 mt-6 border-b border-gray-200 pb-5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-[#144a70]">{video ? '복습 영상' : '타 지점'}</span>
          <RequestStatus confirmed={post.makeup_confirmed} />
        </div>
        <h1 className="my-3 break-words text-2xl font-bold">{post.post_title}</h1>
        <p className="text-sm text-gray-600">{post.user_id} · {formatSeoulDate(post.post_upload_time, true)}</p>
      </header>
      {video ? <AbsenceReviewVideoNotice text={(await getSiteContent()).notices.reviewVideo} /> : <AbsenceMakeupClassNotice />}
      <FileList files={post.file} />
      <div className="view ql-editor my-6" dangerouslySetInnerHTML={{ __html: post.post_contents }} />
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-5">
        {((own && !post.makeup_confirmed) || user.grade_id === 1) && (
          <PostDeleteButton board_type={0} board_id={post.board_id} post_id={post_id} can_edit={canEdit} returnPath="/board/makeup" />
        )}
        {staff && !post.makeup_confirmed && <ConfirmRequest postId={post_id} />}
      </div>
    </article>
  )
}

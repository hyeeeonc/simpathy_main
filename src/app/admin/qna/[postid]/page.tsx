import { notFound } from 'next/navigation'
import { isId } from '@/services/access'
import { isStaff } from '@/services/gradeLabels'
import { safeHtml } from '@/services/richText'
import { getSiteContent } from '@/services/siteSettings'
import { formatSeoulDate } from '@/utils/date'
import '../../../../styles/post.css'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { archivedQuestionWhere } from '@/services/board/qnaArchive'
import QnaBreadcrumb from '@/containers/post/QnaBreadcrumb'
import QnaReplyList from '@/containers/post/QnaReplyList'
import QnaNotice from '@/containers/post/QnaNotice'

export default async function QnaArchivePost({ params: pending }: { params: Promise<{ postid: string }> }) {
  const params = await pending
  const user = await getCurrentUser()
  if (!user || !isStaff(user.grade_id)) return <div>권한이 없습니다.</div>

  const post_id = Number(params.postid)
  if (!isId(post_id)) notFound()
  const post = await prisma.qnapost.findFirst({
    where: { post_id, ...archivedQuestionWhere },
    include: { qnareply: { orderBy: { reply_upload_time: 'asc' } } },
  })
  if (!post) return <div>존재하지 않는 게시물입니다.</div>

  return (
    <div className="w-full rounded-[5px] md:border-solid md:border md:border-gray-300 md:p-6">
      <QnaBreadcrumb isAdmin={true} />
      <div className="my-5 border-b border-gray-300">
        <h1 className="mb-10 text-3xl text-sky-800">
          <strong>[{post.post_qnatype}][{post.post_qnatarget}]</strong>{post.post_title}
        </h1>
        <div className="mb-2.5 text-right text-sm">
          <p className="font-bold text-sky-800">{post.user_id}</p>
          <p className="text-gray-500">{formatSeoulDate(post.post_upload_time, true)}</p>
        </div>
      </div>
      <QnaNotice text={(await getSiteContent()).notices.qna} />
      <div
        className="view ql-editor border-b border-gray-300 py-5"
        dangerouslySetInnerHTML={{ __html: safeHtml(post.post_contents) }}
      />
      <h2 className="my-5 text-xl font-bold text-sky-800">답변</h2>
      <QnaReplyList
        user={user}
        replies={post.qnareply.map(reply => ({ ...reply, author: reply.user_id }))}
        post_id={post_id}
        readOnly
      />
    </div>
  )
}

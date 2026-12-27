import { notFound } from 'next/navigation'
import { readQnaUserId } from '@/services/board/qnaUserPath'
import { formatQnaAuthor, qnaAuthorSelect } from '@/services/board/qnaAuthor'
import { isStaff } from '@/services/gradeLabels'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { isArchivedQuestion, replyHistory } from '@/services/board/qnaArchive'
import { getQnaFilterTypes } from '@/services/board/qnaTypes'
import BoardPagination from '@/containers/board/BoardPagination'
import { getReplySearchConditions } from '@/services/board/qnaPagination'
import { getPageNumber } from '@/services/board/pageNumber'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import QnaReplyTable from '@/containers/board/QnaReplyTable'


const QnaReplyPage = async (props: PageProps<'/board/qna/reply/[userid]'>) => {
  const user = await getCurrentUser()
  const user_id = readQnaUserId((await props.params).userid)
  if (user_id === null) notFound()

  if (
    !user ||
    !(await getQnaAccess(user.grade_id)).read ||
    (!isStaff(user.grade_id) && user.user_id !== user_id)
  ) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15

  const searchParams = await props.searchParams
  const page = getPageNumber(searchParams.page, pageSize)

  const history = replyHistory(user, user_id)
  const where = { AND: [history.replies, getReplySearchConditions(searchParams)] }

  // 데이터베이스에서 qnapost와 qnareply를 조인하여 가져오기
  const replies = await prisma.qnareply.findMany({
    where,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: [{ reply_upload_time: 'desc' }, { reply_id: 'desc' }],
    select: {
      reply_id: true,
      reply_content: true,
      reply_upload_time: true,
      qnapost: {
        select: {
          post_id: true,
          is_archived: true,
          post_title: true,
          post_isAnswered: true,
          user_id: true,
          user: { select: qnaAuthorSelect },
        },
      },
    },
  })

  const showFullAuthor = isStaff(user.grade_id)
  const formattedReplies = replies.flatMap(({ qnapost, ...reply }) => {
    if (!qnapost) return []
    const { user_id, user: author, is_archived, ...post } = qnapost
    return [{
      ...reply,
      qnapost: {
        ...post,
        archived: isArchivedQuestion({ user_id, is_archived }),
        author: showFullAuthor ? user_id : formatQnaAuthor(user_id, author),
      },
    }]
  })

  const [totalPost, qnaTypes] = await Promise.all([
    prisma.qnareply.count({ where }),
    getQnaFilterTypes(history.filterQuestions),
  ])

  return (
    <div className="w-full mt-20">
      <div className="text-sky-800 text-3xl font-bold mb-10">
        {user_id} 답변 목록
      </div>
      <QnaReplyTable qnaTypes={qnaTypes} replies={formattedReplies} />
      <BoardPagination page={page} totalPage={Math.ceil(totalPost / pageSize)} />
    </div>
  )
}

export default QnaReplyPage

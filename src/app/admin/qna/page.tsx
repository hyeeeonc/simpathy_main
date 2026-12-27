import { isStaff } from '@/services/gradeLabels'
import ArchiveQuestionsButton from '@/containers/admin/qna/ArchiveQuestionsButton'
import { questionListFields, activeQuestionWhere, archivedQuestionWhere } from '@/services/board/qnaArchive'
import { getQnaFilterTypes } from '@/services/board/qnaTypes'
import { formatSeoulDate } from '@/utils/date'
import { getQnaSearchConditions } from '@/services/board/qnaPagination'
import { withReplyCounts } from '@/services/board/replyCounts'
import BoardPagination from '@/containers/board/BoardPagination'
import { getPageNumber } from '@/services/board/pageNumber'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import QnaBoardTable from '@/containers/board/QnaBoardTable'


export const revalidate = 1

const BoardPage = async (props: any) => {
  const user = await getCurrentUser()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  if (!isStaff(user.grade_id)) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-8">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const page = getPageNumber((await props.searchParams).page, pageSize)

  const where = { AND: [archivedQuestionWhere, getQnaSearchConditions((await props.searchParams))] }
  const [posts, totalPost, qnaTypes, activeCount] = await Promise.all([
    prisma.qnapost.findMany({
      where,
      select: questionListFields,
      take: pageSize,
      skip: (page - 1) * pageSize,
      orderBy: [{ post_upload_time: 'desc' }, { post_id: 'desc' }],
    }),
    prisma.qnapost.count({ where }),
    getQnaFilterTypes(archivedQuestionWhere),
    user.grade_id === 1 ? prisma.qnapost.count({ where: activeQuestionWhere }) : null,
  ])
  const postsWithReplyCount = await withReplyCounts(posts, 'qna')

  const totalPage = Math.ceil(totalPost / pageSize)

  const formattedPosts = postsWithReplyCount.map(post => ({
    ...post,
    reserve_user_id: null,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-8">
          질문게시판 아카이브
        </div>
        {activeCount !== null && <ArchiveQuestionsButton count={activeCount} />}
        <QnaBoardTable qnaTypes={qnaTypes} isAdmin={true} isUser={false} posts={formattedPosts} currentUser={{ grade_id: user.grade_id }} />
        <BoardPagination page={page} totalPage={totalPage} />
      </div>
    </>
  )
}

export default BoardPage

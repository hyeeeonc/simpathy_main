import { formatQnaAuthor, qnaAuthorSelect } from '@/services/board/qnaAuthor'
import { isStaff } from '@/services/gradeLabels'
import BoardPageLayout from '@/containers/board/BoardPageLayout'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { questionListFields, activeQuestionWhere } from '@/services/board/qnaArchive'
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

export const dynamic = 'force-dynamic'


const BoardPage = async (props: any) => {
  const user = await getCurrentUser()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  if (!(await getQnaAccess(user.grade_id)).read) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const page = getPageNumber((await props.searchParams).page, pageSize)

  const where = {
    ...getQnaSearchConditions((await props.searchParams), true),
    ...activeQuestionWhere,
  }

  const posts = await prisma.qnapost.findMany({
    where,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: {
      post_id: 'desc', // 'asc'로 설정하면 오래된 순으로 정렬
    },
    select: { ...questionListFields, user: { select: qnaAuthorSelect } },
  })

  const postsWithReplyCount = await withReplyCounts(posts, 'qna')

  const totalPost = await prisma.qnapost.count({
    where,
  })

  const totalPage = Math.ceil(totalPost / pageSize)

  const showAuthorLinks = isStaff(user.grade_id)
  const formattedPosts = postsWithReplyCount.map(({ user: author, user_id, ...post }) => ({
    ...post,
    user_id: formatQnaAuthor(user_id, author),
    original_user_id: showAuthorLinks && !isStaff(author.grade_id) ? user_id : undefined,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <BoardPageLayout title="질문게시판">
      <QnaBoardTable qnaTypes={await getQnaFilterTypes(activeQuestionWhere)}
        isAdmin={false}
        isUser={false}
        posts={formattedPosts}
        currentUser={{ grade_id: user.grade_id }}
      />
      <BoardPagination page={page} totalPage={totalPage} />
    </BoardPageLayout>
  )
}

export default BoardPage

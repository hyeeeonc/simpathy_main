import { notFound } from 'next/navigation'
import { readQnaUserId } from '@/services/board/qnaUserPath'
import { isStaff } from '@/services/gradeLabels'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { questionListFields, activeQuestionWhere } from '@/services/board/qnaArchive'
import { formatSeoulDate } from '@/utils/date'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import BoardPagination from '@/containers/board/BoardPagination'
import { withReplyCounts } from '@/services/board/replyCounts'
import { getPageNumber } from '@/services/board/pageNumber'
import QnaBoardTable from '@/containers/board/QnaBoardTable'

export const revalidate = 1

const BoardPage = async (props: PageProps<'/board/qna/user/[userid]'>) => {
  const user_id = readQnaUserId((await props.params).userid)
  if (user_id === null) notFound()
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

  if (!isStaff(user.grade_id) && user.user_id !== user_id) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15
  const searchParams = await props.searchParams
  const page = getPageNumber(searchParams.page, pageSize)
  const where = { AND: [activeQuestionWhere, { user_id }] }
  const [posts, count] = await Promise.all([
    prisma.qnapost.findMany({
      where, select: questionListFields, take: pageSize, skip: (page - 1) * pageSize,
      orderBy: { post_id: 'desc' },
    }),
    prisma.qnapost.count({ where }),
  ])
  const formattedPosts = (await withReplyCounts(posts, 'qna')).map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          질문게시판
        </div>

        <>
          <QnaBoardTable isAdmin={false} isUser={true} posts={formattedPosts} currentUser={{ grade_id: user.grade_id }} />
          <BoardPagination page={page} totalPage={Math.ceil(count / pageSize)} />
        </>
      </div>
    </>
  )
}

export default BoardPage

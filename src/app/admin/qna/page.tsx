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

  if (user?.grade_id === undefined || user?.grade_id > 2) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const page = getPageNumber(props.searchParams.page, pageSize)

  const where = {
    ...getQnaSearchConditions(props.searchParams),
    user_id: '(알 수 없음)',
  }

  const posts = await prisma.qnapost.findMany({
    where,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: [{ post_upload_time: 'desc' }, { post_id: 'desc' }],
  })

  const postsWithReplyCount = await withReplyCounts(posts, 'qna')

  const totalPost = await prisma.qnapost.count({
    where,
  })

  const totalPage = Math.ceil(totalPost / pageSize)

  const formattedPosts = postsWithReplyCount.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          질문게시판 아카이브
        </div>
        {/* {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )} */}

        <>
          <QnaBoardTable qnaTypes={await getQnaFilterTypes({ user_id: '(알 수 없음)' })} isAdmin={true} isUser={false} posts={formattedPosts} currentUser={user} />
          <BoardPagination page={page} totalPage={totalPage} />
        </>
      </div>
    </>
  )
}

export default BoardPage

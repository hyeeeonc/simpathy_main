import { formatSeoulDate } from '@/utils/date'
import BoardPagination from '@/containers/board/BoardPagination'
import { getPageNumber } from '@/services/board/pageNumber'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import QnaBoardTable from '@/containers/board/QnaBoardTable'

// import qnaPagination from '@/services/board/qnaPagination'

export const revalidate = 1
interface WhereCondition {
  post_isAnswered?: number | undefined
  post_qnatype?: '문학' | '독서' | '기타' | undefined
  post_qnatarget?:
    | '기출문제'
    | '강의'
    | '기타'
    | '교재(강의교재)'
    | '교재(학습자료)'
    | undefined
  OR?: {
    post_title?: { contains: string } | undefined
    post_contents?: { contains: string } | undefined
  }[]
  user_id: string
}

const BoardPage = async (props: any) => {
  const user = await getCurrentUser()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  // const posts = await prisma.qnapost.findMany()

  if (user?.grade_id === undefined || user?.grade_id > 2) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const page = getPageNumber(props.searchParams.page, pageSize)

  const searchText = props.searchParams.search
  const isAnswered = props.searchParams.isAnswered
  const qnaType = props.searchParams.qnaType
  const qnaTarget = props.searchParams.qnaTarget

  const whereCondition: WhereCondition = {
    post_isAnswered:
      isAnswered === '0' || isAnswered === '1' || isAnswered === '2'
        ? Number(isAnswered)
        : undefined,
    post_qnatype:
      qnaType === '문학' || qnaType === '독서' || qnaType === '기타'
        ? qnaType
        : undefined,
    post_qnatarget:
      qnaTarget === '기출문제' ||
      qnaTarget === '강의' ||
      qnaTarget === '기타' ||
      qnaTarget === '교재(강의교재)' ||
      qnaTarget === '교재(학습자료)'
        ? qnaTarget
        : undefined,
    user_id: '(알 수 없음)',
  }

  if (searchText) {
    whereCondition.OR = [
      { post_title: { contains: searchText } },
      { post_contents: { contains: searchText } },
    ]
  }

  const posts = await prisma.qnapost.findMany({
    where: whereCondition,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: {
      post_upload_time: 'desc', // 'asc'로 설정하면 오래된 순으로 정렬
    },
  })

  const postIds = posts.map(post => post.post_id)

  const repliesCount = await prisma.qnareply.groupBy({
    by: ['post_id'],
    _count: {
      post_id: true,
    },
    where: {
      post_id: {
        in: postIds,
      },
    },
  })

  const postsWithReplyCount = posts.map(post => {
    const replyCount =
      repliesCount.find(reply => reply.post_id === post.post_id)?._count
        .post_id || 0
    return {
      ...post,
      replyCount,
    }
  })

  const totalPost = await prisma.qnapost.count({
    where: whereCondition,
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
          <QnaBoardTable isAdmin={true} isUser={false} posts={formattedPosts} currentUser={user} />
          <BoardPagination page={page} totalPage={totalPage} />
        </>
      </div>
    </>
  )
}

export default BoardPage

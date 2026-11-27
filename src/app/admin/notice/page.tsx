import { formatSeoulDate } from '@/utils/date'
import BoardTable from '@/containers/board/BoardTable'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getPaginatedPosts } from '@/services/board/pagination'
import BoardPagination from '@/containers/board/BoardPagination'
import { getPageNumber } from '@/services/board/pageNumber'

const BoardPage = async (props: any) => {
  const pageSize = 15 // 한 페이지당 노출할 post 개수
  const board_id = 13
  const currentUser = await getCurrentUser()
  const currentBoard = await prisma.board.findUnique({
    where: { board_id },
  })

  const page = getPageNumber(props.searchParams.page, pageSize)

  if (!currentBoard) {
    return <div>존재하지 않는 게시판입니다.</div>
  }

  if (
    !currentUser ||
    currentUser.grade_id === undefined ||
    currentUser.grade_id > 2
  ) {
    return <div>권한이 없습니다.</div>
  }

  const searchText = "(알 수 없음)"
  const searchType = "fornotice"
  let { posts, totalPost } = await getPaginatedPosts(
    board_id,
    page,
    pageSize,
    searchText,
    searchType,
  )
  const totalPage = Math.ceil(totalPost / pageSize)

  const postIds = posts.map(post => post.post_id)

  const repliesCount = await prisma.reply.groupBy({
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

  const formattedPosts = postsWithReplyCount.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          {currentBoard.board_name}
        </div>
        {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )}
        {posts.length !== 0 && (
          <BoardTable isAdmin={true} posts={formattedPosts} board_id={board_id} />
        )}
        <BoardPagination page={page} totalPage={totalPage} />
      </div>
    </>
  )
}

export default BoardPage

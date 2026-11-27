import { formatSeoulDate } from '@/utils/date'
import BoardTable from '@/containers/board/BoardTable'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { getPaginatedPosts } from '@/services/board/pagination'
import BoardPagination from '@/containers/board/BoardPagination'
import { getPageNumber } from '@/services/board/pageNumber'
import BoardWriteButton from '@/containers/board/BoardWriteButton'

const BoardPage = async (props: any) => {
  const pageSize = 15 // 한 페이지당 노출할 post 개수
  const board_id = Number(props.params.id)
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
    currentUser.grade_id > currentBoard.board_read_auth
  ) {
    return <div>권한이 없습니다.</div>
  }

  const searchText = props.searchParams.search
  const searchType = props.searchParams.searchType
  let { posts, totalPost } = await getPaginatedPosts(
    board_id,
    page,
    pageSize,
    searchText,
    searchType,
  )
  const totalPage = Math.ceil(totalPost / pageSize)

  // let posts = await pagination(board_id, page, pageSize, searchText, searchType)

  if (page === 1) {
    const noticePosts = await prisma.post.findMany({
      where: { isNotice: true },
      orderBy: {
        post_upload_time: 'desc',
      },
    })

    // 중복된 id 확인을 위해 Set 사용
    const postIds = new Set(noticePosts.map(post => post.post_id))

    // 중복된 id를 가지는 noticePosts 필터링
    posts = posts.filter(post => !postIds.has(post.post_id))

    // 중복된 id를 제거한 noticePosts를 posts 배열에 추가
    posts.unshift(...noticePosts)
  }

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
        {currentBoard.board_write_auth >= currentUser.grade_id && (
          <BoardWriteButton board_id={board_id} />
        )}
        {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )}
        {posts.length !== 0 && (
          <BoardTable posts={formattedPosts} board_id={board_id} />
        )}
        <BoardPagination page={page} totalPage={totalPage} />
      </div>
    </>
  )
}

export default BoardPage

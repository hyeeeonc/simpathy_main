import { notFound } from 'next/navigation'
import { getBoardPermissions } from '@/services/grades'
import { formatSeoulDate } from '@/utils/date'
import { withReplyCounts } from '@/services/board/replyCounts'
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
  if (!Number.isSafeInteger(board_id) || board_id < 1) notFound()
  const currentUser = await getCurrentUser()
  const currentBoard = await prisma.board.findUnique({
    where: { board_id },
  })

  const page = getPageNumber(props.searchParams.page, pageSize)

  if (!currentBoard) {
    return <div>존재하지 않는 게시판입니다.</div>
  }

  const permissions = currentUser ? await getBoardPermissions(currentUser.grade_id) : null
  if (
    !currentUser ||
    currentUser.grade_id === undefined ||
    !permissions?.allows(currentBoard.board_read_auth)
  ) {
    return <div>권한이 없습니다.</div>
  }

  const canWrite = permissions.allows(currentBoard.board_write_auth) &&
    permissions.membershipLevel < 6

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

  const postsWithReplyCount = await withReplyCounts(posts, 'general')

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
        {canWrite && (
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

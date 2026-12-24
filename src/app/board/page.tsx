import { formatSeoulDate } from '@/utils/date'
import { withReplyCounts } from '@/services/board/replyCounts'
import BoardTable from '@/containers/board/BoardTable'
import getCurrentUser from '@/services/getCurrentUser'
import { getBoardPermissions } from '@/services/grades'
import { getPaginatedPosts } from '@/services/board/pagination'
import BoardPagination from '@/containers/board/BoardPagination'
import { getPageNumber } from '@/services/board/pageNumber'

const BoardPage = async (props: any) => {
  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const user = await getCurrentUser()
  if (!user) return <div>로그인이 필요합니다.</div>
  const permissions = await getBoardPermissions(user.grade_id)
  const page = getPageNumber(props.searchParams.page, pageSize)

  const { posts, totalPost } = await getPaginatedPosts(
    0, page, pageSize, permissions, props.searchParams.search, props.searchParams.searchType,
  )
  const totalPage = Math.ceil(totalPost / pageSize)
  const postsWithReplyCount = await withReplyCounts(posts, 'general')

  const formattedPosts = postsWithReplyCount.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          전체 게시글
        </div>
        {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )}
        {posts.length !== 0 && (
          <BoardTable posts={formattedPosts} />
        )}
        <BoardPagination page={page} totalPage={totalPage} />
      </div>
    </>
  )
}

export default BoardPage

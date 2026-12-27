import BoardPageLayout from '@/containers/board/BoardPageLayout'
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
  const page = getPageNumber((await props.searchParams).page, pageSize)

  const { posts, totalPost } = await getPaginatedPosts(
    0, page, pageSize, permissions, (await props.searchParams).search, (await props.searchParams).searchType,
  )
  const totalPage = Math.ceil(totalPost / pageSize)
  const postsWithReplyCount = await withReplyCounts(posts, 'general')

  const formattedPosts = postsWithReplyCount.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <BoardPageLayout title="전체 게시글">
      {posts.length === 0 && (
        <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
          등록된 게시글이 없습니다.
        </div>
      )}
      {posts.length !== 0 && (
        <BoardTable posts={formattedPosts} />
      )}
      <BoardPagination page={page} totalPage={totalPage} />
    </BoardPageLayout>
  )
}

export default BoardPage

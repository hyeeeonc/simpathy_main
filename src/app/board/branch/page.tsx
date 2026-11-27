import { formatSeoulDate } from '@/utils/date'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import BranchBoardTable from '@/containers/board/BranchBoardTable'

const BoardPage = async () => {
  const user = await getCurrentUser()
  if (!user) return <div>로그인이 필요합니다.</div>

  const where = user.branch_id === 1 ? undefined : { branch_id: user.branch_id }
  const [branches, posts] = await Promise.all([
    prisma.branch.findMany({ where }),
    prisma.branchpost.findMany({
      where,
      select: {
        post_id: true,
        post_title: true,
        post_upload_time: true,
        branch_id: true,
      },
    }),
  ])
  const branch = branches.find(item => item.branch_id === user.branch_id)

  const formattedPosts = posts.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          {branch?.branch_name}
        </div>
        {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )}
        {posts.length !== 0 && (
          <>
            <BranchBoardTable
              posts={formattedPosts}
              branch_id={user.branch_id}
              branches={branches}
            />
          </>
        )}
      </div>
    </>
  )
}

export default BoardPage

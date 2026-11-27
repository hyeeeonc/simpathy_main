import { formatSeoulDate } from '@/utils/date'
import BoardTable from '@/containers/board/BoardTable'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import BoardPagination from '@/containers/board/BoardPagination'
import branchPagenation from '@/services/board/branchPagenation'
import BranchBoardTable from '@/containers/board/BranchBoardTable'
import BranchBoardSearch from '@/containers/board/BranchBoardSearch'

const BoardPage = async (props: any) => {
  const user = await getCurrentUser()
  const branches = await prisma.branch.findMany()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  const branch = await prisma.branch.findUnique({
    where: { branch_id: user.branch_id },
  })

  const posts =
    user?.branch_id === 1
      ? await prisma.branchpost.findMany()
      : await prisma.branchpost.findMany({
          where: {
            branch_id: user.branch_id,
          },
        })

  // if (user?.grade_id === undefined || user?.grade_id >= 4) {
  //   return (
  //     <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
  //       접근 권한이 없습니다.
  //     </div>
  //   )
  // }

  // const pageSize = 15 // 한 페이지당 노출할 post 개수

  // const pageHandler = () => {
  //   const page = props.searchParams.page
  //   if (!/^\d+$/.test(page) || page === undefined || page === null) return 1
  //   else if (Number(page) < 1) return 1
  //   else return Number(page)
  // }

  // const totalPost = await prisma.branchpost.count()

  // const page = pageHandler()

  // const searchText = props.searchParams.search
  // const searchType = props.searchParams.searchType
  // console.log(searchText, searchType)

  // if (
  //   (user?.grade_id === undefined || user?.grade_id >= 3) &&
  //   (searchType != undefined || searchText != undefined)
  // ) {
  //   return (
  //     <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
  //       접근 권한이 없습니다.
  //     </div>
  //   )
  // }

  // const posts = await branchPagenation(
  //   user?.branch_id,
  //   page,
  //   pageSize,
  //   searchText,
  //   searchType,
  // )

  // const totalPage = Math.ceil(totalPost / pageSize)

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
            {/* {user?.branch_id === 1 && <BranchBoardSearch branches={branches} />} */}
            <BranchBoardTable
              posts={formattedPosts}
              branch_id={user?.branch_id}
              branches={branches}
            />
            {/* <BoardPagination board_id={0} page={page} totalPage={totalPage} /> */}
          </>
        )}
      </div>
    </>
  )
}

export default BoardPage

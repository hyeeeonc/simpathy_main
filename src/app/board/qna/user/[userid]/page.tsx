import { getMembershipLevel } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import { formatSeoulDate } from '@/utils/date'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import QnaBoardTable from '@/containers/board/QnaBoardTable'

export const revalidate = 1

const BoardPage = async (props: any) => {
  const user_id = decodeURIComponent(props.params.userid)
  const user = await getCurrentUser()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  // const posts = await prisma.qnapost.findMany()

  if ((await getMembershipLevel(user.grade_id)) >= 6) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  if (user?.grade_id >= 3 && user?.user_id !== user_id) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const posts = await prisma.qnapost.findMany({
    where: { AND: [activeQuestionWhere, { user_id }] },
  })

  const formattedPosts = posts.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      <div className="w-full mt-20">
        <div className="text-sky-800 text-3xl font-bold mb-[100px]">
          질문게시판
        </div>
        {/* {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )} */}

        <>
          <QnaBoardTable isAdmin={false} isUser={true} posts={formattedPosts} currentUser={user} />
        </>
      </div>
    </>
  )
}

export default BoardPage

import { getMembershipLevel } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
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

export const dynamic = 'force-dynamic'


const BoardPage = async (props: any) => {
  const user = await getCurrentUser()

  if (!user) {
    return <div>로그인이 필요합니다.</div>
  }

  if ((await getMembershipLevel(user.grade_id)) >= 6) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15 // 한 페이지당 노출할 post 개수

  const page = getPageNumber(props.searchParams.page, pageSize)

  const where = {
    ...getQnaSearchConditions(props.searchParams, true),
    ...activeQuestionWhere,
  }

  const posts = await prisma.qnapost.findMany({
    where,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: {
      post_id: 'desc', // 'asc'로 설정하면 오래된 순으로 정렬
    },
    include: {
      user: {
        select: {
          user_name: true, // user 테이블에서 user_name 필드만 가져옵니다.
          grade_id: true,
        },
      },
    },
  })

  // *표 넣기
  const updatedPosts = posts.map(post => {
    const original_user_id = post.user_id
    const { user_id, user } = post

    if (user && user.grade_id >= 3) {
      const { user_name } = user

      let modifiedUserName = user_name
      if (user_name.length === 4) {
        // 마지막 글자가 숫자 또는 영어인 경우
        const lastChar = user_name[user_name.length - 1]
        if (/[0-9A-Za-z]/.test(lastChar)) {
          modifiedUserName = user_name[0] + '*' + user_name.slice(2)
        } else {
          // 한글 이름인 경우
          modifiedUserName = user_name.slice(0, 2) + '*' + user_name.slice(3)
        }
      } else if (user_name.length > 1) {
        // 일반적인 경우 (두 번째 글자를 *)
        modifiedUserName = user_name[0] + '*' + user_name.slice(2)
      }

      // user_id에서 기존 user_name을 수정된 user_name으로 교체
      const modifiedUserId = user_id.replace(user_name, modifiedUserName)

      // 결과 반환
      return {
        ...post,
        user_id: modifiedUserId,
        original_user_id: original_user_id,
        user: {
          ...user,
          user_name: modifiedUserName, // user_name도 수정된 값을 반영
        },
      }
    }

    // 조건을 만족하지 않으면 원본 데이터 유지
    return post
  })

  const postsWithReplyCount = await withReplyCounts(updatedPosts, 'qna')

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
          질문게시판
        </div>
        {/* {posts.length === 0 && (
          <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
            등록된 게시글이 없습니다.
          </div>
        )} */}

        <>
          <QnaBoardTable qnaTypes={await getQnaFilterTypes(activeQuestionWhere)}
            isAdmin={false}
            isUser={false}
            posts={formattedPosts}
            currentUser={user}
          />
          <BoardPagination page={page} totalPage={totalPage} />
        </>
      </div>
    </>
  )
}

export default BoardPage

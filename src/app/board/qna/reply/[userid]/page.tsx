import { getQnaAccess } from '@/services/board/qnaAccess'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import { getQnaFilterTypes } from '@/services/board/qnaTypes'
import BoardPagination from '@/containers/board/BoardPagination'
import { getReplySearchConditions } from '@/services/board/qnaPagination'
import { getPageNumber } from '@/services/board/pageNumber'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import QnaReplyTable from '@/containers/board/QnaReplyTable'


const QnaReplyPage = async (props: any) => {
  const user = await getCurrentUser()
  const user_id = decodeURIComponent(props.params.userid)

  if (
    !user ||
    !(await getQnaAccess(user.grade_id)).read ||
    (user.grade_id >= 3 && user.user_id !== user_id)
  ) {
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
  }

  const pageSize = 15

  const page = getPageNumber(props.searchParams.page, pageSize)

  const where = {
    user_id,
    AND: [{ qnapost: activeQuestionWhere }, getReplySearchConditions(props.searchParams)],
  }

  // 데이터베이스에서 qnapost와 qnareply를 조인하여 가져오기
  const replies = await prisma.qnareply.findMany({
    where,
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: [{ reply_upload_time: 'desc' }, { reply_id: 'desc' }],
    include: {
      qnapost: {
        select: {
          post_id: true,
          post_title: true,
          post_contents: true,
          post_qnatype: true,
          post_qnatarget: true,
          post_isAnswered: true,
          post_upload_time: true,
          user: {
            select: {
              user_id: true,
              grade_id: true,
            },
          },
        },
      },
    },
  })

  const totalPost = await prisma.qnareply.count({
    where,
  })

  const totalPage = Math.ceil(totalPost / pageSize)

  if (user) {
    return (
      <>
        <div className="w-full mt-20">
          <div className="text-sky-800 text-3xl font-bold mb-10 ">
            {user_id} 답변 목록
          </div>
          <QnaReplyTable qnaTypes={await getQnaFilterTypes({ ...activeQuestionWhere, qnareply: { some: { user_id } } })} userId={user_id} replies={replies} />
          <BoardPagination
            page={page}
            totalPage={totalPage}
          />
        </div>
      </>
    )
  } else
    return (
      <div className="w-full flex justify-center text-xl font-bold mb-[100px]">
        접근 권한이 없습니다.
      </div>
    )
}

export default QnaReplyPage

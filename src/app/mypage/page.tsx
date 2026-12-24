import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import MyPageUser from '@/containers/mypage/MyPageUser'
import MyPagePosting from '@/containers/mypage/MyPagePosting'
import MyPageAdmin from '@/containers/mypage/MyPageAdmin'

async function Mypage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id > 0) {
    const { user_id, user_name, branch_id, grade_id } = currentUser
    const [branch, grade, replies, boards, questions] = await Promise.all([
      prisma.branch.findUnique({
        where: { branch_id },
        select: { branch_name: true },
      }),
      prisma.grade.findUnique({
        where: { grade_id },
        select: { grade_name: true },
      }),
      prisma.qnareply.count({ where: { user_id, qnapost: activeQuestionWhere } }),
      prisma.post.count({ where: { user_id, board: { makeup_type: null } } }),
      prisma.qnapost.count({ where: { AND: [activeQuestionWhere, { user_id }] } }),
    ])

    if (branch) {
      return (
        <>
          <MyPageUser name={user_name} email={user_id} branchName={branch.branch_name} />
          <MyPagePosting
            grade={grade?.grade_name ?? ''}
            replies={replies}
            boards={boards}
            user_id={user_id}
            questions={questions}
          />
          {grade_id <= 2 && <MyPageAdmin isOperator={grade_id === 1} />}
        </>
      )
    }
  }

  return (
    <div>
      사용자를 확인할 수 없습니다.
      <br />
      다시 로그인해 주세요
    </div>
  )
}

export default Mypage

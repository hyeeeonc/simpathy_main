import { isStaff } from '@/services/gradeLabels'
import { getBoardPermissions, getGrades } from '@/services/grades'
import { activePosts } from '@/services/board/pagination'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { activeQuestionWhere, replyHistory } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import MyPageUser from '@/containers/mypage/MyPageUser'
import MyPagePosting from '@/containers/mypage/MyPagePosting'
import MyPageAdmin from '@/containers/mypage/MyPageAdmin'

async function Mypage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id > 0) {
    const { user_id, user_name, grade_id } = currentUser
    const grades = getGrades()
    const [qna, permissions] = await Promise.all([getQnaAccess(grade_id, grades), getBoardPermissions(grade_id, grades)])
    const [grade, replies, boards, questions] = await Promise.all([
      grades.then(rows => rows.find(grade => grade.grade_id === grade_id)),
      qna.read ? prisma.qnareply.count({ where: replyHistory(currentUser, user_id).replies }) : null,
      prisma.post.count({ where: { AND: [activePosts(permissions), { user_id }] } }),
      qna.read ? prisma.qnapost.count({ where: { AND: [activeQuestionWhere, { user_id }] } }) : null,
    ])

    return (
      <>
        <MyPageUser name={user_name} />
        <MyPagePosting
          grade={grade?.grade_name ?? ''}
          replies={replies}
          boards={boards}
          user_id={user_id}
          questions={questions}
        />
        {isStaff(grade_id) && <MyPageAdmin isOperator={grade_id === 1} />}
      </>
    )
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

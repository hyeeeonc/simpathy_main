import { getGrades } from '@/services/grades'
import { getQnaPolicy } from '@/services/board/qnaAccess'
import QnaAccessSettings from '@/containers/admin/manage/QnaAccessSettings'
import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import getCurrentUser from '@/services/getCurrentUser'
import BoardManage from '@/containers/admin/manage/BoardManage'

async function AdminManagePage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id === 1) {
    const [grades, policy] = await Promise.all([getGrades(), getQnaPolicy()])
    return (
      <AdminPageLayout title="게시판 관리">
        <QnaAccessSettings grades={grades} initial={policy} />
        <BoardManage grades={grades} />
      </AdminPageLayout>
    )
  } else return <div>접근 권한이 없습니다</div>
}

export default AdminManagePage

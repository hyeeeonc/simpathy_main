import SemesterCleanup from '@/containers/admin/user/SemesterCleanup'
import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import getCurrentUser from '@/services/getCurrentUser'
import AdminUser from '@/containers/admin/user/AdminUser'

async function AdminUserPage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id <= 2) {
    return (
      <AdminPageLayout title="유저 관리" actions={currentUser.grade_id === 1 && (
        <a href="#semester-cleanup" className="text-sm font-medium text-gray-700 hover:underline">
          연간 학생 일괄 삭제
        </a>
      )}>
        <AdminUser />
        {currentUser.grade_id === 1 && <SemesterCleanup />}
      </AdminPageLayout>
    )
  } else return <div>접근 권한이 없습니다</div>
}

export default AdminUserPage

import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import getCurrentUser from '@/services/getCurrentUser'
import AdminUser from '@/containers/admin/user/AdminUser'

async function AdminUserPage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id <= 2) {
    return (
      <AdminPageLayout title="유저 관리">
        <AdminUser />
      </AdminPageLayout>
    )
  } else return <div>접근 권한이 없습니다</div>
}

export default AdminUserPage

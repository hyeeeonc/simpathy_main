import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import getCurrentUser from '@/services/getCurrentUser'
import AdminManage from '@/containers/admin/manage/AdminManage'

async function AdminManagePage() {
  const currentUser = await getCurrentUser()

  if (currentUser && currentUser.grade_id === 1) {
    return (
      <AdminPageLayout title="게시판 관리">
        <AdminManage />
      </AdminPageLayout>
    )
  } else return <div>접근 권한이 없습니다</div>
}

export default AdminManagePage

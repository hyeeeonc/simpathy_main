import { getGrades } from '@/services/grades'
import { isStaff } from '@/services/gradeLabels'
import prisma from '@/libs/prisma'
import SemesterCleanup from '@/containers/admin/user/SemesterCleanup'
import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import getCurrentUser from '@/services/getCurrentUser'
import AdminUser from '@/containers/admin/user/AdminUser'

async function AdminUserPage() {
  const currentUser = await getCurrentUser()

  if (currentUser && isStaff(currentUser.grade_id)) {
    const [grades, branches] = await Promise.all([getGrades(), prisma.branch.findMany({ orderBy: { branch_id: 'asc' } })])
    return (
      <AdminPageLayout title="유저 관리" actions={currentUser.grade_id === 1 && (
        <a href="#semester-cleanup" className="text-sm font-medium text-gray-700 hover:underline">
          연간 학생 일괄 삭제
        </a>
      )}>
        <AdminUser operator={currentUser.grade_id === 1} grades={grades} branches={branches} />
        {currentUser.grade_id === 1 && <SemesterCleanup />}
      </AdminPageLayout>
    )
  } else return <div>접근 권한이 없습니다</div>
}

export default AdminUserPage

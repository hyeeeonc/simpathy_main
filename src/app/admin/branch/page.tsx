import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { canManageBranches, reservedBranchId } from '@/services/adminBranch'
import AdminBranch from '@/containers/admin/branch/AdminBranch'

export default async function AdminBranchPage() {
  if (!canManageBranches(await getCurrentUser())) return <div>접근 권한이 없습니다.</div>

  const branches = await prisma.branch.findMany({
    where: { branch_id: { not: reservedBranchId } },
    orderBy: { branch_id: 'asc' },
  })
  return (
    <AdminPageLayout title="지점 관리">
      <AdminBranch branches={branches} />
    </AdminPageLayout>
  )
}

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
    <main className="mx-auto my-12 max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">지점 관리</h1>
      <AdminBranch branches={branches} />
    </main>
  )
}

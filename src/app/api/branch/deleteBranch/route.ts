import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { canManageBranches, isBranchId, isBranchWriteConflict, reservedBranchId } from '@/services/adminBranch'

export async function DELETE(request: Request) {
  const user = await getCurrentUser()
  if (!canManageBranches(user)) {
    return Response.json({ message: '지점을 삭제할 권한이 없습니다.' }, { status: user ? 403 : 401 })
  }

  const body = await request.json().catch(() => null)
  const branch_id: unknown = body?.branch_id
  if (!isBranchId(branch_id)) return Response.json({ message: '삭제할 지점을 확인해 주세요.' }, { status: 400 })
  if (branch_id === reservedBranchId) {
    return Response.json({ message: '운영자 지점은 고정입니다.' }, { status: 409 })
  }

  try {
    const result = await prisma.$transaction(async tx => {
      const branch = await tx.branch.findUnique({ where: { branch_id }, select: { branch_id: true } })
      if (!branch) return { status: 404, message: '해당 지점이 없습니다.' }

      const users = await tx.user.count({ where: { branch_id } })
      if (users) {
        return { status: 409, message: `회원 ${users}명이 배정되어 있습니다. 회원 관리에서 소속 지점을 변경한 뒤 다시 시도해 주세요.` }
      }

      const hasHistory = await tx.attend.findFirst({ where: { branch_id }, select: { attend_id: true } }) ||
        await tx.consulting.findFirst({ where: { branch_id }, select: { consulting_id: true } }) ||
        await tx.branchpost.findFirst({ where: { branch_id }, select: { post_id: true } }) ||
        await tx.attend_snapshot.findFirst({ where: { branch_id }, select: { id: true } }) ||
        await tx.attend_summary.findFirst({ where: { branch_id }, select: { id: true } })
      if (hasHistory) {
        return { status: 409, message: '연결된 출석, 상담 또는 게시물 기록이 있어 이 지점을 보존합니다.' }
      }

      await tx.branch.delete({ where: { branch_id } })
      return { status: 200, message: '지점을 삭제했습니다.' }
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    return Response.json({ message: result.message }, { status: result.status })
  } catch (error) {
    if (!isBranchWriteConflict(error)) throw error
    return Response.json({ message: '지점에 연결된 정보가 변경되었습니다. 다시 시도해 주세요.' }, { status: 409 })
  }
}

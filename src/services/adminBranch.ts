import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'

export const reservedBranchId = 1

export function canManageBranches(user: { grade_id: number } | null) {
  return user?.grade_id === 1 || user?.grade_id === 2
}

export function parseBranchName(value: unknown) {
  if (typeof value !== 'string') return null
  const name = value.trim()
  return name && name.length <= 50 ? name : null
}

export function isBranchId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647
}

export function isBranchWriteConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    ['P2003', 'P2034'].includes(error.code)
}

export async function saveBranchName(branch_name: string, branch_id?: number) {
  return prisma.$transaction(async tx => {
    if (branch_id && !(await tx.branch.findUnique({ where: { branch_id } }))) return null

    const duplicate = await tx.branch.findFirst({
      where: { branch_name, ...(branch_id ? { branch_id: { not: branch_id } } : {}) },
      select: { branch_id: true },
    })
    if (duplicate) return false

    return branch_id
      ? tx.branch.update({ where: { branch_id }, data: { branch_name } })
      : tx.branch.create({ data: { branch_name } })
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
}

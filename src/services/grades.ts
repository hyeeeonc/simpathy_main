import prisma from '@/libs/prisma'
import type { Prisma } from '@prisma/client'
import { cache } from 'react'
import type {} from 'react/canary'

export const getGrades = cache(() => prisma.grade.findMany({
  select: { grade_id: true, grade_order: true, grade_name: true },
  orderBy: [{ grade_order: 'asc' }, { grade_id: 'asc' }],
}))

type BoardAccess = { board_read_auth: number; board_write_auth: number }
type GradeRank = { grade_id: number; grade_order: number }

export function gradePermissions(gradeId: number, grades: GradeRank[]) {
  const orders = new Map(grades.map(grade => [grade.grade_id, grade.grade_order]))
  const current = orders.get(gradeId)
  const allows = (threshold: number) => {
    const limit = orders.get(threshold)
    return current !== undefined && limit !== undefined && current <= limit
  }

  return {
    allows,
    canWrite(board: BoardAccess) {
      return allows(board.board_read_auth) && allows(board.board_write_auth)
    },
    where(field: keyof BoardAccess): Prisma.boardWhereInput {
      const ids = grades.filter(grade => allows(grade.grade_id)).map(grade => grade.grade_id)
      return {
        board_read_auth: { in: ids },
        ...(field === 'board_write_auth' && { board_write_auth: { in: ids } }),
      }
    },
    eligibleGradeIds(threshold: number) {
      const limit = orders.get(threshold)
      if (limit === undefined) return []
      return grades.filter(grade => grade.grade_order <= limit).map(grade => grade.grade_id)
    },
  }
}

export async function getBoardPermissions(gradeId: number, pendingGrades = getGrades()) {
  return gradePermissions(gradeId, await pendingGrades)
}

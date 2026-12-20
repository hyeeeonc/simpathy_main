import prisma from '@/libs/prisma'
import type { Prisma } from '@prisma/client'
import { cache } from 'react'
import type {} from 'react/canary'

export const getGrades = cache(() => prisma.grade.findMany({
  orderBy: [{ grade_order: 'asc' }, { grade_id: 'asc' }],
}))

export async function getMembershipLevel(gradeId: number) {
  if (gradeId <= 6) return gradeId
  const grade = (await getGrades()).find(grade => grade.grade_id === gradeId)
  return grade?.grade_level ?? 6
}

type BoardAuthField = 'board_read_auth' | 'board_write_auth'

export async function getBoardPermissions(gradeId: number) {
  const grades = await getGrades()
  const orders = new Map(grades.map(grade => [grade.grade_id, grade.grade_order]))
  const rank = (id: number) => orders.get(id) ?? id
  const currentRank = rank(gradeId)
  const allows = (threshold: number) => currentRank <= rank(threshold)

  return {
    membershipLevel: grades.find(grade => grade.grade_id === gradeId)?.grade_level ?? 6,
    allows,
    where(field: BoardAuthField): Prisma.boardWhereInput {
      return {
        OR: [
          { [field]: { in: grades.filter(grade => allows(grade.grade_id)).map(grade => grade.grade_id) } },
          { [field]: { notIn: grades.map(grade => grade.grade_id), gte: currentRank } },
        ],
      }
    },
    eligibleGradeIds(threshold: number) {
      return grades.filter(grade => grade.grade_id > 0 && grade.grade_order <= rank(threshold))
        .map(grade => grade.grade_id)
    },
  }
}

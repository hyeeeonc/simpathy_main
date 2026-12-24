import type { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import { getBoardPermissions } from '@/services/grades'

export const makeupTypes = ['video', 'branch']
export const isStaff = (grade: number) => grade === 1 || grade === 2

export async function getMakeupAccess(user: { grade_id: number; user_id: string }) {
  const permissions = await getBoardPermissions(user.grade_id)
  const staff = isStaff(user.grade_id)
  const boards = await prisma.board.findMany({
    where: {
      makeup_type: { in: makeupTypes },
      ...permissions.where('board_read_auth'),
    },
    select: { board_id: true, makeup_type: true, board_write_auth: true },
    orderBy: { makeup_type: 'desc' },
  })
  const where: Prisma.postWhereInput = {
    board_id: { in: boards.map(board => board.board_id) },
    user_id: staff ? { not: '(알 수 없음)' } : user.user_id,
  }
  const writable = boards.filter(board =>
    permissions.membershipLevel < 6 && permissions.allows(board.board_write_auth))
  return { boards, writable, staff, where }
}

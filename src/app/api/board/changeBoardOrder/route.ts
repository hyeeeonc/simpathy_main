import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import { moveBoard } from '@/services/board/boardOrder'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const { board_id, change, neighbor_id } = await request.json().catch(() => null) ?? {}
  if (!Number.isSafeInteger(board_id) || board_id <= 0 || (change !== 1 && change !== -1) ||
      (neighbor_id !== undefined && (!Number.isSafeInteger(neighbor_id) || neighbor_id <= 0))) {
    return new Response(null, { status: 400 })
  }

  try {
    const status = await prisma.$transaction(
      tx => moveBoard(tx, board_id, change, neighbor_id),
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    return new Response(null, { status })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      return new Response(null, { status: 409 })
    }
    throw error
  }
}

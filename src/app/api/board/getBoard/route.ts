import prisma from '@/libs/prisma'
import { boardMenuOrder } from '@/services/board/boardOrder'

export async function GET() {
  const boards = await prisma.board.findMany({
    where: { makeup_type: null },
    orderBy: boardMenuOrder,
  })
  return Response.json(boards)
}

export const dynamic = 'force-dynamic'

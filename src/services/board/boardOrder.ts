import type { Prisma } from '@prisma/client'

// 기존 순서가 같은 경우에도 메뉴와 이동 대상이 매번 같은 순서로 정렬된다.
const withinCategory = [{ board_order: 'asc' }, { board_id: 'asc' }] satisfies Prisma.boardOrderByWithRelationInput[]

export const boardMenuOrder = [
  { category: { category_order: 'asc' } },
  { category_id: 'asc' },
  ...withinCategory,
] satisfies Prisma.boardOrderByWithRelationInput[]

type Position = { board_id: number; board_order: number }

function categoryBoards(tx: Prisma.TransactionClient, categoryId: number) {
  return tx.board.findMany({
    where: { category_id: categoryId, makeup_type: null },
    select: { board_id: true, board_order: true },
    orderBy: withinCategory,
  })
}

async function saveOrder(tx: Prisma.TransactionClient, boards: Position[]) {
  for (let index = 0; index < boards.length; index++) {
    const board = boards[index]
    if (board.board_order === index) continue
    await tx.board.update({
      where: { board_id: board.board_id },
      data: { board_order: index },
    })
  }
}

// 빈 순번과 중복을 정리하고 맨 뒤에 추가할 때 쓸 순번을 돌려준다.
export async function normalizeBoardOrder(tx: Prisma.TransactionClient, categoryId: number) {
  const boards = await categoryBoards(tx, categoryId)
  await saveOrder(tx, boards)
  return boards.length
}

export async function moveBoard(
  tx: Prisma.TransactionClient,
  boardId: number,
  change: 1 | -1,
  neighborId?: number,
) {
  const board = await tx.board.findUnique({
    where: { board_id: boardId, AND: { makeup_type: null } },
    select: { category_id: true },
  })
  if (!board) return 404

  const boards = await categoryBoards(tx, board.category_id)
  const index = boards.findIndex(item => item.board_id === boardId)
  const neighbor = boards[index + change]
  if (index < 0 || !neighbor || (neighborId !== undefined && neighbor.board_id !== neighborId)) {
    return 409
  }

  boards[index + change] = boards[index]
  boards[index] = neighbor
  await saveOrder(tx, boards)
  return 200
}

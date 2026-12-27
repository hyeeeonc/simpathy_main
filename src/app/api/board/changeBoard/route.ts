import { validName } from '@/services/board/categoryOrder'
import { normalizeBoardOrder } from '@/services/board/boardOrder'
import { saveBoard } from '@/services/board/saveBoard'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const { board_id, board_name, board_read_auth, board_write_auth, category_id, comments_enabled } = await request.json().catch(() => null) ?? {}
  if (!validName(board_name) || !Number.isSafeInteger(board_id) || board_id <= 0 ||
      !Number.isSafeInteger(category_id) || category_id <= 0) {
    return new Response(null, { status: 400 })
  }
  if (comments_enabled !== undefined && typeof comments_enabled !== 'boolean') {
    return new Response(null, { status: 400 })
  }
  return saveBoard(async tx => {
    const where = { board_id, AND: { makeup_type: null } }
    const before = await tx.board.findUniqueOrThrow({ where, select: { category_id: true } })
    const moved = before.category_id !== category_id
    const board_order = moved ? await normalizeBoardOrder(tx, category_id) : undefined

    await tx.board.update({
      where,
      data: { board_name, board_read_auth, board_write_auth, category_id, comments_enabled, board_order },
    })
    if (moved) await normalizeBoardOrder(tx, before.category_id)
  }, board_read_auth, board_write_auth)
}

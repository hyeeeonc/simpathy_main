import { validName } from '@/services/board/categoryOrder'
import { normalizeBoardOrder } from '@/services/board/boardOrder'
import { saveBoard } from '@/services/board/saveBoard'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const body = await request.json().catch(() => null)
  if (!validName(body?.board_name) || !Number.isSafeInteger(body?.category_id) || body.category_id <= 0) {
    return new Response(null, { status: 400 })
  }
  if (body.comments_enabled !== undefined && typeof body.comments_enabled !== 'boolean') {
    return new Response(null, { status: 400 })
  }
  return saveBoard(async tx => tx.board.create({
    data: {
      board_name: body.board_name,
      comments_enabled: body.comments_enabled,
      board_read_auth: body.board_read_auth,
      board_write_auth: body.board_write_auth,
      category_id: body.category_id,
      board_order: await normalizeBoardOrder(tx, body.category_id),
    },
  }), body.board_read_auth, body.board_write_auth)
}

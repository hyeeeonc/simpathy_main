import { saveBoard } from '@/services/board/saveBoard'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const { board_id, board_name, board_read_auth, board_write_auth, category_id, comments_enabled } = await request.json()
  if (comments_enabled !== undefined && typeof comments_enabled !== 'boolean') {
    return new Response(null, { status: 400 })
  }
  return saveBoard(tx => tx.board.update({
    where: { board_id, AND: { makeup_type: null } },
    data: { board_name, board_read_auth, board_write_auth, category_id, comments_enabled },
  }), board_read_auth, board_write_auth)
}

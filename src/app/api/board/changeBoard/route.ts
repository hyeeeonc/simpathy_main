import { saveBoard } from '@/services/board/saveBoard'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const { board_id, board_name, board_read_auth, board_write_auth, category_id } = await request.json()
  return saveBoard(tx => tx.board.update({
    where: { board_id },
    data: { board_name, board_read_auth, board_write_auth, category_id },
  }), board_read_auth, board_write_auth)
}

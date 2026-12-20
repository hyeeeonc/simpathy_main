import { saveBoard } from '@/services/board/saveBoard'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })

  const body = await request.json()
  return saveBoard(tx => tx.board.create({
    data: {
      board_name: body.board_name,
      board_read_auth: body.board_read_auth,
      board_write_auth: body.board_write_auth,
      category_id: body.category_id,
      board_order: body.board_order,
    },
  }), body.board_read_auth, body.board_write_auth)
}

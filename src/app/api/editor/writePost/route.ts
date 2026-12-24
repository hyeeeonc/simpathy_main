import { getMembershipLevel, getBoardPermissions } from '@/services/grades'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if ((await getMembershipLevel(currentUser.grade_id)) >= 6) return new Response(null, { status: 403 })

  const { board_id, post_title, post_contents } = await request.json()
  if (!Number.isSafeInteger(board_id) || board_id < 1 || typeof post_title !== 'string' ||
      !post_title.trim() || post_title.length > 100 || typeof post_contents !== 'string' || !post_contents.trim()) {
    return new Response(null, { status: 400 })
  }
  const board = await prisma.board.findUnique({
    where: { board_id },
    select: { board_write_auth: true, board_read_auth: true, makeup_type: true },
  })
  if (!board) return new Response(null, { status: 404 })
  const permissions = await getBoardPermissions(currentUser.grade_id)
  if (!permissions.allows(board.board_write_auth) || (board.makeup_type && !permissions.allows(board.board_read_auth))) {
    return new Response(null, { status: 403 })
  }

  const post = await prisma.post.create({
    data: {
      board_id,
      user_id: currentUser.user_id,
      post_title,
      post_contents,
      post_upload_time: new Date(),
    },
  })

  if (!post) return new Response(null, { status: 404 })
  const responseBody = JSON.stringify(post)

  return new Response(responseBody, {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

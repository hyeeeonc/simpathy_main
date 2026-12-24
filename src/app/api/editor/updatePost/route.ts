import { getBoardPermissions, getMembershipLevel } from '@/services/grades'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { Prisma } from '@prisma/client'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })

  if ((await getMembershipLevel(currentUser.grade_id)) >= 6) return new Response(null, { status: 403 })

  const { board_id, post_id, post_title, post_contents } = await request.json()
  if (!Number.isSafeInteger(board_id) || !Number.isSafeInteger(post_id)) return new Response(null, { status: 400 })
  const currentPost = await prisma.post.findUnique({
    where: { post_id, user_id: currentUser.user_id },
    select: { board_id: true, board: { select: { board_write_auth: true, board_read_auth: true, makeup_type: true } } },
  })
  if (!currentPost) return new Response(null, { status: 404 })

  const permissions = await getBoardPermissions(currentUser.grade_id)
  if (!permissions.allows(currentPost.board.board_write_auth)) return new Response(null, { status: 403 })
  if (currentPost.board.makeup_type && (currentPost.board_id !== board_id ||
      !permissions.allows(currentPost.board.board_read_auth))) return new Response(null, { status: 403 })
  if (currentPost.board_id !== board_id) {
    const target = await prisma.board.findUnique({ where: { board_id, AND: { makeup_type: null } }, select: { board_write_auth: true } })
    if (!target) return new Response(null, { status: 404 })
    if (!permissions.allows(target.board_write_auth)) return new Response(null, { status: 403 })
  }

  try {
    const post = await prisma.post.update({
      where: { post_id, user_id: currentUser.user_id, board_id: currentPost.board_id, makeup_confirmed: false },
      data: {
        board_id,
        post_title,
        post_contents,
        post_update_time: new Date(),
      },
    })
    return Response.json(post)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return new Response(null, { status: 404 })
    }
    throw error
  }
}

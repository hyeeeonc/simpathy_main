import { getBoardPermissions } from '@/services/grades'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })
  if (user.grade_id !== 1) return new Response(null, { status: 403 })

  const body = await request.json().catch(() => null)
  const postId = body?.post_id
  if (!Number.isInteger(postId) || postId < 1) {
    return new Response(null, { status: 400 })
  }

  const post = await prisma.post.findUnique({
    where: { post_id: postId, board: { makeup_type: null } },
    select: { user_id: true, board: { select: { board_read_auth: true } } },
  })
  if (!post) return new Response(null, { status: 404 })
  const permissions = await getBoardPermissions(user.grade_id)
  if (post.user_id !== user.user_id || !permissions.allows(post.board.board_read_auth)) {
    return new Response(null, { status: 403 })
  }

  // A post sends at most one notification to each eligible member.
  const recipients = await prisma.user.findMany({
    where: {
      grade_id: { in: permissions.eligibleGradeIds(post.board.board_read_auth) },
      user_id: { notIn: [user.user_id, '(알 수 없음)'] },
    },
    select: { user_id: true },
  })
  if (!recipients.length) return Response.json({ sentCount: 0 })

  const { count } = await prisma.notification.createMany({
    data: recipients.map(recipient => ({
      recipient_id: recipient.user_id,
      kind: 'POST',
      post_id: postId,
    })),
    skipDuplicates: true,
  })
  return Response.json({ sentCount: count })
}

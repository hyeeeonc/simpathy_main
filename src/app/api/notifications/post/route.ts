import { unreadSince } from '@/services/notifications/retention'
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
    where: {
      post_id: postId,
      user_id: { not: '(알 수 없음)' },
      board: { makeup_type: null },
    },
    select: { board: { select: { board_read_auth: true } } },
  })
  if (!post) return new Response(null, { status: 404 })
  const permissions = await getBoardPermissions(user.grade_id)
  if (!permissions.allows(post.board.board_read_auth)) {
    return new Response(null, { status: 403 })
  }

  const recipients = await prisma.user.findMany({
    where: {
      grade_id: { in: permissions.eligibleGradeIds(post.board.board_read_auth) },
      user_id: { notIn: [user.user_id, '(알 수 없음)'] },
    },
    select: { user_id: true },
  })
  if (!recipients.length) return Response.json({ sentCount: 0 })

  const now = new Date()
  const [, , { count }] = await prisma.$transaction([
    // Serialize sends for the same post even when it has no notification rows yet.
    prisma.$queryRaw`SELECT post_id FROM post WHERE post_id = ${postId} FOR UPDATE`,
    // Keep pending deliveries intact. A new ID prevents a stale click from reading a resend.
    prisma.notification.deleteMany({
      where: {
        post_id: postId,
        recipient_id: { in: recipients.map(recipient => recipient.user_id) },
        NOT: unreadSince(now),
      },
    }),
    prisma.notification.createMany({
      data: recipients.map(recipient => ({
        recipient_id: recipient.user_id,
        kind: 'POST',
        post_id: postId,
        created_at: now,
      })),
      skipDuplicates: true,
    }),
  ], { isolationLevel: 'ReadCommitted' })
  return Response.json({ sentCount: count })
}

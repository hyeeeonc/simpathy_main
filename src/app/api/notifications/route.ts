import { activePosts } from '@/services/board/pagination'
import { getBoardPermissions } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import type { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import type { NotificationFeed, NotificationItem } from '@/types/notification'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })

  const permissions = await getBoardPermissions(user.grade_id)
  const where: Prisma.notificationWhereInput = {
    recipient_id: user.user_id,
    OR: [
      { post: activePosts(permissions) },
      ...(permissions.membershipLevel < 6 ? [{ qnapost: activeQuestionWhere }] : []),
    ],
  }
  const [rows, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      orderBy: { notification_id: 'desc' },
      take: 30,
      select: {
        notification_id: true,
        kind: true,
        created_at: true,
        read_at: true,
        post: { select: { post_id: true, board_id: true, post_title: true } },
        qnapost: { select: { post_id: true, post_title: true } },
      },
    }),
    prisma.notification.count({ where: { ...where, read_at: null } }),
  ])

  const notifications: NotificationItem[] = rows.flatMap(row => {
    const target = row.post ?? row.qnapost
    if (!target) return []

    return [{
      id: row.notification_id,
      kind: row.kind,
      title: target.post_title,
      href: row.post
        ? `/board/${row.post.board_id}/${row.post.post_id}`
        : `/board/qna/${target.post_id}`,
      createdAt: row.created_at.toISOString(),
      read: row.read_at !== null,
    }]
  })

  return Response.json({ notifications, unreadCount } satisfies NotificationFeed, {
    headers: { 'Cache-Control': 'private, no-store' },
  })
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })

  const body = await request.json().catch(() => null)
  const id = body?.id
  const markAll = body?.all === true
  if (!markAll && (!Number.isInteger(id) || id < 1)) {
    return new Response(null, { status: 400 })
  }

  await prisma.notification.updateMany({
    where: {
      recipient_id: user.user_id,
      read_at: null,
      ...(markAll ? {} : { notification_id: id }),
    },
    data: { read_at: new Date() },
  })
  return new Response(null, { status: 204 })
}

export const dynamic = 'force-dynamic'

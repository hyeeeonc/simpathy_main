import { activeSince, notificationLimit, unreadSince } from '@/services/notifications/retention'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { activePosts } from '@/services/board/pagination'
import { getBoardPermissions, getGrades } from '@/services/grades'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import type { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import type { NotificationFeed, NotificationItem } from '@/types/notification'

async function visibleNotifications(user: { grade_id: number; user_id: string }) {
  const grades = getGrades()
  const [permissions, qna] = await Promise.all([
    getBoardPermissions(user.grade_id, grades),
    getQnaAccess(user.grade_id, grades),
  ])
  const where: Prisma.notificationWhereInput = {
    recipient_id: user.user_id,
    // Old reply notifications remain in storage until the scheduled cleanup.
    kind: { not: 'QNA_REPLY' },
    OR: [
      { post: activePosts(permissions) },
      ...(qna.read ? [{ qnapost: activeQuestionWhere }] : []),
    ],
  }
  return where
}

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 401 })

  const where = await visibleNotifications(user)
  const now = new Date()
  const unread = { ...where, ...unreadSince(now) }
  const select = {
    notification_id: true,
    kind: true,
    created_at: true,
    read_at: true,
    post: { select: { post_id: true, board_id: true, post_title: true } },
    qnapost: { select: { post_id: true, post_title: true } },
  } as const
  const [latest, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { AND: [where, activeSince(now)] },
      orderBy: { notification_id: 'desc' },
      take: notificationLimit,
      select,
    }),
    prisma.notification.count({ where: unread }),
  ])

  // Older unread items must remain reachable even when newer items are read.
  const unseen = Math.min(notificationLimit, unreadCount) - latest.filter(row => !row.read_at).length
  const rows = [...latest]
  if (unseen > 0 && latest.length === notificationLimit) {
    const older = await prisma.notification.findMany({
      where: { ...unread, notification_id: { lt: latest[latest.length - 1].notification_id } },
      orderBy: { notification_id: 'desc' },
      take: unseen,
      select,
    })
    rows.push(...older)
  }
  rows.sort((a, b) => Number(!!a.read_at) - Number(!!b.read_at))
  rows.length = Math.min(rows.length, notificationLimit)

  const notifications: NotificationItem[] = rows.flatMap(row => {
    const target = row.post ?? row.qnapost
    if (!target || row.kind === 'QNA_REPLY') return []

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

  const now = new Date()
  await prisma.notification.updateMany({
    where: {
      ...await visibleNotifications(user),
      ...unreadSince(now),
      ...(markAll ? {} : { notification_id: id }),
    },
    data: { read_at: now },
  })
  return new Response(null, { status: 204 })
}

export const dynamic = 'force-dynamic'

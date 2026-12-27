import type { notification_kind } from '@prisma/client'

export interface NotificationItem {
  id: number
  kind: Exclude<notification_kind, 'QNA_REPLY'>
  title: string
  href: string
  createdAt: string
  read: boolean
}

export interface NotificationFeed {
  notifications: NotificationItem[]
  unreadCount: number
}

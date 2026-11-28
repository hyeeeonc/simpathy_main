import type { notification_kind } from '@prisma/client'

export interface NotificationItem {
  id: number
  kind: notification_kind
  title: string
  href: string
  createdAt: string
  read: boolean
}

export interface NotificationFeed {
  notifications: NotificationItem[]
  unreadCount: number
}

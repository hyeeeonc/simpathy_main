const day = 24 * 60 * 60 * 1000

// Keep these windows aligned with the daily MySQL cleanup event.
export const readLifetime = day
export const unreadLifetime = 30 * day
export const notificationLimit = 10

export function unreadSince(now: Date) {
  return { read_at: null, created_at: { gt: new Date(now.getTime() - unreadLifetime) } }
}

export function activeSince(now: Date) {
  return {
    OR: [
      unreadSince(now),
      { read_at: { gt: new Date(now.getTime() - readLifetime) } },
    ],
  }
}

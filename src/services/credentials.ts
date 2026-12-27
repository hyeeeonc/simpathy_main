import { createHmac } from 'node:crypto'

export function validPassword(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length >= 8 && Buffer.byteLength(value) <= 72
}

// Only the encrypted JWT and the server-side session reader use this value.
export function accountVersion(hash: string) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET is required')
  const version = createHmac('sha256', secret).update(hash)
  if (process.env.MAINTENANCE_MODE === 'true') version.update('\0maintenance\0' + process.env.MAINTENANCE_CODE)
  return version.digest('base64url')
}

// Bound process-local memory, including attempts for nonexistent IDs.
const attempts = new Map<string, { until: number; count: number }>()
export function allowLogin(id: string, now = Date.now()) {
  const key = id.normalize('NFKC').trim().toLowerCase()
  const previous = attempts.get(key)
  if (previous && previous.until > now) return ++previous.count <= 10
  if (attempts.size >= 10000) {
    for (const [k, value] of attempts) if (value.until <= now) attempts.delete(k)
    if (attempts.size >= 10000) return false
  }
  attempts.set(key, { until: now + 60000, count: 1 })
  return true
}

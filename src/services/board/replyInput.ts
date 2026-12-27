import { isId } from '@/services/access'

export async function readReply(request: Request, nested: boolean, editing = false) {
  const { post_id, origin_id, reply_id, reply_content } = await request.json().catch(() => null) ?? {}
  if (!isId(post_id) || (nested && !isId(origin_id)) || (editing && !isId(reply_id)) ||
      typeof reply_content !== 'string' || !reply_content.trim() || Buffer.byteLength(reply_content) > 65535) return null
  return { post_id, origin_id, reply_id, reply_content }
}

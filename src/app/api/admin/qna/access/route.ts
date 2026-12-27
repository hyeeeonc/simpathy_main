import { saveBoard } from '@/services/board/saveBoard'
import { accessKey, validPolicy } from '@/services/board/qnaAccess'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return new Response(null, { status: user ? 403 : 401 })
  const body: unknown = await request.json().catch(() => null)
  if (!validPolicy(body)) return new Response(null, { status: 400 })
  const value = { read: body.read, write: body.write }
  return saveBoard(tx => tx.site_setting.upsert({
    where: { setting_key: accessKey },
    create: { setting_key: accessKey, value },
    update: { value },
  }), value.read, value.write, 204)
}

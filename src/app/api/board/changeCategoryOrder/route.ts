import { orderCategories } from '@/services/board/categoryOrder'
import { requireUser, isId } from '@/services/access'

export async function PUT(request: Request) {
  const user = await requireUser('operator')
  if (user instanceof Response) return user
  const { category_id, change } = await request.json().catch(() => null) ?? {}
  if (!isId(category_id) || ![1, -1].includes(change)) return new Response(null, { status: 400 })

  return orderCategories({ id: category_id, change })
}

import { orderCategories, validName } from '@/services/board/categoryOrder'
import { requireUser } from '@/services/access'

export async function POST(request: Request) {
  const user = await requireUser('operator')
  if (user instanceof Response) return user
  const { category_name } = await request.json().catch(() => null) ?? {}
  if (!validName(category_name)) return new Response(null, { status: 400 })
  return orderCategories({ name: category_name })
}

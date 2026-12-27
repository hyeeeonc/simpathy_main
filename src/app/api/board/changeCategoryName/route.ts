import { validName } from '@/services/board/categoryOrder'
import { requireUser, isId } from '@/services/access'
import prisma from '@/libs/prisma'

export async function PUT(request: Request) {
  const user = await requireUser('operator')
  if (user instanceof Response) return user
  const { category_id, category_name } = await request.json().catch(() => null) ?? {}
  if (!isId(category_id) || !validName(category_name)) return new Response(null, { status: 400 })

  const board = await prisma.category.updateMany({
    where: { category_id },
    data: { category_name },
  })

  if (!board.count) return new Response(null, { status: 404 })
  return new Response(null, { status: 200 })
}

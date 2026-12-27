import { categoryOrder } from '@/services/board/categoryOrder'
import prisma from '@/libs/prisma'

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: categoryOrder,
  })
  return Response.json(categories)
}

export const dynamic = 'force-dynamic'

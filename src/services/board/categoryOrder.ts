import prisma from '@/libs/prisma'
import { Prisma } from '@prisma/client'

export const categoryOrder = [{ category_order: 'asc' }, { category_id: 'asc' }] satisfies Prisma.categoryOrderByWithRelationInput[]

export function validName(name: unknown): name is string {
  return typeof name === 'string' && !!name.trim() && name.length <= 50
}

export async function orderCategories(action: { name: string } | { id: number; change: number }) {
  try {
    return await prisma.$transaction(async tx => {
      const rows = await tx.category.findMany({ orderBy: categoryOrder })
      if ('id' in action) {
        const at = rows.findIndex(row => row.category_id === action.id)
        const next = at + action.change
        if (at < 0 || !rows[next]) return new Response(null, { status: 409 })
        ;[rows[at], rows[next]] = [rows[next], rows[at]]
      }
      for (const [index, row] of rows.entries()) {
        if (row.category_order !== index) await tx.category.update({
          where: { category_id: row.category_id }, data: { category_order: index },
        })
      }
      if ('name' in action) await tx.category.create({
        data: { category_name: action.name.trim(), category_order: rows.length },
      })
      return new Response(null, { status: 200 })
    }, { isolationLevel: 'Serializable' })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      return new Response(null, { status: 409 })
    }
    throw error
  }
}

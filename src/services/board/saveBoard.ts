import prisma from '@/libs/prisma'
import { Prisma } from '@prisma/client'

export async function saveBoard(
  operation: (tx: Prisma.TransactionClient) => Promise<unknown>,
  readAuth: unknown,
  writeAuth: unknown,
) {
  if (typeof readAuth !== 'number' || !Number.isInteger(readAuth) ||
      typeof writeAuth !== 'number' || !Number.isInteger(writeAuth)) {
    return new Response(null, { status: 400 })
  }

  const ids = Array.from(new Set([readAuth, writeAuth]))
  try {
    return await prisma.$transaction(async tx => {
      const matches = await tx.grade.count({ where: { grade_id: { in: ids } } })
      if (matches !== ids.length) return new Response(null, { status: 409 })

      await operation(tx)
      return new Response(null, { status: 200 })
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2034') return new Response(null, { status: 409 })
      if (error.code === 'P2025') return new Response(null, { status: 404 })
    }
    throw error
  }
}

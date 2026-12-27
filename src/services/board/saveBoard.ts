import prisma from '@/libs/prisma'
import { Prisma } from '@prisma/client'

export async function saveBoard(
  operation: (tx: Prisma.TransactionClient) => Promise<unknown>,
  readAuth: unknown,
  writeAuth: unknown,
  successStatus = 200,
) {
  if (typeof readAuth !== 'number' || !Number.isInteger(readAuth) ||
      typeof writeAuth !== 'number' || !Number.isInteger(writeAuth)) {
    return new Response(null, { status: 400 })
  }

  const ids = Array.from(new Set([readAuth, writeAuth]))
  try {
    return await prisma.$transaction(async tx => {
      const grades = await tx.grade.findMany({
        where: { grade_id: { in: ids } },
        select: { grade_id: true, grade_order: true },
      })
      const read = grades.find(grade => grade.grade_id === readAuth)
      const write = grades.find(grade => grade.grade_id === writeAuth)
      if (!read || !write) return new Response(null, { status: 409 })
      if (write.grade_order > read.grade_order) return new Response(null, { status: 400 })

      await operation(tx)
      return new Response(null, { status: successStatus })
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2034' || error.code === 'P2003') return new Response(null, { status: 409 })
      if (error.code === 'P2025') return new Response(null, { status: 404 })
    }
    throw error
  }
}

import { createHash } from 'node:crypto'
import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

const unknownUser = '(알 수 없음)'
const eligible = { grade_id: { gt: 2 }, user_id: { not: unknownUser } }
const timeoutMs = 10 * 60 * 1000

function error(message: string, status: number) {
  return Response.json({ message }, { status })
}

async function snapshot(db: Prisma.TransactionClient, actor: string, issuedAt: number) {
  const users = await db.user.findMany({
    where: eligible,
    orderBy: { user_id: 'asc' },
    select: { user_id: true, grade_id: true, branch_id: true, user_pw: true },
  })
  // Bind confirmation to the operator and exact accounts, even if the count is unchanged.
  const token = createHash('sha256').update(JSON.stringify([actor, issuedAt, users])).digest('hex')
  const counts = new Map<number, number>()
  for (const { grade_id } of users) counts.set(grade_id, (counts.get(grade_id) ?? 0) + 1)
  return { ids: users.map(user => user.user_id), counts, token }
}

async function handle(request: Request, execute: boolean) {
  const actor = await getCurrentUser()
  if (actor?.grade_id !== 1) return error('운영자만 실행할 수 있습니다.', actor ? 403 : 401)
  const body = execute ? await request.json().catch(() => null) : null
  const issuedAt = execute ? body?.issuedAt : Date.now()
  if (execute && (body?.confirmation !== '학생 전체 삭제' || !Number.isSafeInteger(issuedAt) ||
      issuedAt > Date.now() || Date.now() - issuedAt > timeoutMs || typeof body?.token !== 'string')) {
    return error('대상을 새로 조회하고 확인 문구를 입력해 주세요.', 400)
  }

  try {
    return await prisma.$transaction(async tx => {
      const operator = await tx.user.findUnique({
        where: { user_id: actor.user_id }, select: { grade_id: true },
      })
      if (operator?.grade_id !== 1) return error('운영자만 실행할 수 있습니다.', 403)
      const placeholder = await tx.user.findUnique({
        where: { user_id: unknownUser }, select: { user_id: true },
      })
      if (placeholder?.user_id !== unknownUser) return error('기록을 보존할 계정이 없습니다.', 409)

      const { ids, counts, token } = await snapshot(tx, actor.user_id, issuedAt)
      if (!execute) {
        const grades = await tx.grade.findMany({ orderBy: { grade_order: 'asc' } })
        const groups = grades.filter(g => counts.has(g.grade_id)).map(g => ({
          name: g.grade_name, count: counts.get(g.grade_id),
        }))
        return Response.json({ count: ids.length, groups, token, issuedAt },
          { headers: { 'Cache-Control': 'private, no-store' } })
      }
      if (!ids.length || body.token !== token || body.count !== ids.length) {
        return error('대상 계정이 변경되었습니다. 다시 조회해 주세요.', 409)
      }

      let questions = 0
      for (let i = 0; i < ids.length; i += 500) {
        const batch = ids.slice(i, i + 500)
        const where = { user_id: { in: batch } }
        const data = { user_id: unknownUser }
        await tx.consulting.updateMany({ where, data })
        await tx.post.updateMany({ where, data: { ...data, isNotice: false } })
        await tx.reply.updateMany({ where, data })
        await tx.qnareply.updateMany({ where, data })
        const archived = await tx.qnapost.updateMany({
          where, data: { ...data, is_archived: true, reserve_user_id: null },
        })
        questions += archived.count
        await tx.qnapost.updateMany({
          where: { reserve_user_id: { in: batch } }, data: { reserve_user_id: null },
        })
        const removed = await tx.user.deleteMany({ where: { AND: [eligible, where] } })
        if (removed.count !== batch.length) throw new Error('Account set changed')
      }
      return Response.json({ count: ids.length, questions })
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 60000 })
  } catch (cause) {
    if (cause instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2003', 'P2034', 'P2028'].includes(cause.code)) {
      return error('연결 기록이나 동시 변경으로 작업을 중단했습니다. 다시 조회해 주세요.', 409)
    }
    return error('처리를 완료하지 못했습니다. 회원 목록을 다시 확인해 주세요.', 500)
  }
}

export function POST(request: Request) {
  return handle(request, false)
}

export function DELETE(request: Request) {
  return handle(request, true)
}

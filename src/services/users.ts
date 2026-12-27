import type { Prisma } from '@prisma/client'
import { hash } from 'bcrypt'
import prisma from '@/libs/prisma'
import { requireUser, isId } from '@/services/access'
import { validPassword } from '@/services/credentials'

export const unknownUser = '(알 수 없음)'

export async function detachRecords(tx: Prisma.TransactionClient, ids: string[], archive: boolean) {
  const where = { user_id: { in: ids } }
  const data = { user_id: unknownUser }
  await tx.post.updateMany({ where, data: { ...data, isNotice: false } })
  await tx.reply.updateMany({ where, data })
  await tx.qnareply.updateMany({ where, data })
  const questions = await tx.qnapost.updateMany({
    where, data: { ...data, ...(archive && { is_archived: true }), reserve_user_id: null },
  })
  await tx.qnapost.updateMany({
    where: { reserve_user_id: { in: ids } }, data: { reserve_user_id: null },
  })
  return questions.count
}

function validName(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= 50
}

const failed = (status: number) => new Response(null, { status })
const stale = new Error('Account selection changed')

export async function manageUsers(request: Request, operation: 'signup' | 'update' | 'delete', bulk = false) {
  const actor = await requireUser('staff')
  if (actor instanceof Response) return actor
  const body = await request.json().catch(() => null) ?? {}
  const { user_id, grade_id, branch_id, user_name, user_phone, user_parent_phone } = body
  const ids = bulk ? body.user_ids : [user_id]
  if (!Array.isArray(ids) || !ids.length || !ids.every(validName) ||
      new Set(ids).size !== ids.length || ids.includes(unknownUser)) return failed(400)
  const assistant = actor.grade_id === 2
  if (operation !== 'delete') {
    if (!isId(grade_id) || !isId(branch_id)) return failed(400)
    if (assistant && grade_id <= 2) return failed(403)
    if (!bulk && (!validName(user_name) || [user_phone, user_parent_phone].some(
      phone => phone != null && (typeof phone !== 'string' || phone.length > 50),
    ))) return failed(400)
  }

  const data = { grade_id, branch_id, ...(!bulk && { user_name, user_phone, user_parent_phone }) }
  try {
    if (operation === 'signup') {
      if (!validPassword(body.user_pw)) return failed(400)
      const { user_pw, ...created } = await prisma.user.create({
        data: { ...data, user_id, user_name, user_pw: await hash(body.user_pw, 12) },
      })
      return Response.json(created)
    }

    return await prisma.$transaction(async tx => {
      const where = {
        user_id: { in: ids, not: unknownUser },
        ...(assistant && { grade_id: { gt: 2 } }),
      }
      const targets = await tx.user.findMany({ where, select: { user_id: true } })
      const found = new Set(targets.map(u => u.user_id))
      if (found.size !== ids.length || !ids.every(id => found.has(id))) return failed(409)
      if (operation === 'delete') {
        if (ids.includes(actor.user_id)) return failed(403)
        await detachRecords(tx, ids, false)
      }
      const result = operation === 'delete'
        ? await tx.user.deleteMany({ where })
        : await tx.user.updateMany({ where, data })
      if (result.count !== ids.length) throw stale
      return new Response(null, { status: 200 })
    }, { isolationLevel: 'Serializable' })
  } catch (error) {
    if (error === stale || (error && typeof error === 'object' && 'code' in error &&
        ['P2002', 'P2003', 'P2025', 'P2034'].includes(String(error.code)))) return failed(409)
    throw error
  }
}

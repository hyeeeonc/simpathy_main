import { accessKey, validPolicy } from '@/services/board/qnaAccess'
import { Prisma } from '@prisma/client'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { isFixedGrade } from '@/services/gradeLabels'

const counterKey = 'last-grade-id'

function reply(message: string, status = 200) {
  return Response.json({ message }, { status })
}

function transactionError(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) throw error
  if (error.code === 'P2025') return reply('해당 등급이 없습니다.', 404)
  if (['P2002', 'P2003', 'P2034'].includes(error.code)) {
    return reply('등급이나 연결된 정보가 변경되었습니다. 다시 시도해 주세요.', 409)
  }
  throw error
}

async function operator() {
  const user = await getCurrentUser()
  return user?.grade_id === 1 ? null : reply('운영자만 등급을 변경할 수 있습니다.', user ? 403 : 401)
}

function parseId(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647
    ? value : null
}

export async function POST(request: Request) {
  const denied = await operator()
  if (denied) return denied

  const body = await request.json().catch(() => null)
  const grade_name = typeof body?.name === 'string' ? body.name.trim() : ''
  if (!grade_name || grade_name.length > 50) {
    return reply('등급 이름을 1~50자로 입력해 주세요.', 400)
  }

  try {
    return await prisma.$transaction(async tx => {
      if (await tx.grade.findFirst({ where: { grade_name }, select: { grade_id: true } })) {
        return reply('이미 사용 중인 등급 이름입니다.', 409)
      }

      const counter = await tx.site_setting.findUniqueOrThrow({ where: { setting_key: counterKey } })
      if (typeof counter.value !== 'number' || !Number.isSafeInteger(counter.value) || counter.value < 6) {
        throw new Error('Invalid grade counter')
      }
      const existing = await tx.grade.aggregate({ _max: { grade_id: true, grade_order: true } })
      const grade_id = Math.max(counter.value, existing._max.grade_id ?? 6) + 1
      const grade_order = Math.max(existing._max.grade_order ?? 3, 3) + 1
      await tx.site_setting.update({ where: { setting_key: counterKey }, data: { value: grade_id } })
      await tx.grade.create({ data: { grade_id, grade_name, grade_order } })
      return reply('등급을 추가했습니다.', 201)
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  } catch (error) {
    return transactionError(error)
  }
}

export async function PUT(request: Request) {
  const denied = await operator()
  if (denied) return denied

  const body = await request.json().catch(() => null)
  const id = parseId(body?.id)
  const neighborId = parseId(body?.neighborId)
  if (!id || !neighborId || id === neighborId) return reply('이동할 등급을 확인해 주세요.', 400)
  if (isFixedGrade(id) || isFixedGrade(neighborId)) return reply('운영자·조교·현장 수강생은 순서가 고정입니다.', 409)

  try {
    return await prisma.$transaction(async tx => {
      const grades = await tx.grade.findMany({ orderBy: [{ grade_order: 'asc' }, { grade_id: 'asc' }] })
      const index = grades.findIndex(grade => grade.grade_id === id)
      const neighborIndex = grades.findIndex(grade => grade.grade_id === neighborId)
      if (index === -1 || neighborIndex === -1) return reply('해당 등급이 없습니다.', 404)
      if (Math.abs(index - neighborIndex) !== 1) return reply('등급 순서가 변경되었습니다. 다시 확인해 주세요.', 409)

      const grade = grades[index]
      const neighbor = grades[neighborIndex]
      await tx.grade.update({ where: { grade_id: id }, data: { grade_order: neighbor.grade_order } })
      await tx.grade.update({ where: { grade_id: neighborId }, data: { grade_order: grade.grade_order } })
      return reply('등급 순서를 변경했습니다.')
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  } catch (error) {
    return transactionError(error)
  }
}

export async function DELETE(request: Request) {
  const denied = await operator()
  if (denied) return denied

  const body = await request.json().catch(() => null)
  const grade_id = parseId(body?.id)
  if (!grade_id) return reply('삭제할 등급을 확인해 주세요.', 400)
  if (isFixedGrade(grade_id)) return reply('운영자·조교·현장 수강생은 삭제할 수 없습니다.', 409)

  try {
    return await prisma.$transaction(async tx => {
      if (!(await tx.grade.findUnique({ where: { grade_id } }))) return reply('해당 등급이 없습니다.', 404)

      const users = await tx.user.count({ where: { grade_id } })
      if (users) return reply(`회원 ${users}명이 이 등급을 사용합니다. 회원 관리에서 등급을 바꾼 뒤 다시 시도해 주세요.`, 409)

      const board = await tx.board.findFirst({
        where: { OR: [{ board_read_auth: grade_id }, { board_write_auth: grade_id }] },
        select: { board_name: true },
      })
      if (board) return reply(`‘${board.board_name}’의 읽기 또는 쓰기 기준에 이 등급이 사용됩니다.`, 409)

      const policy = (await tx.site_setting.findUnique({ where: { setting_key: accessKey } }))?.value
      if (validPolicy(policy) && (policy.read === grade_id || policy.write === grade_id)) {
        return reply('질문 게시판의 읽기 또는 쓰기 기준에 이 등급이 사용됩니다.', 409)
      }

      await tx.grade.delete({ where: { grade_id } })
      return reply('등급을 삭제했습니다.')
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
  } catch (error) {
    return transactionError(error)
  }
}

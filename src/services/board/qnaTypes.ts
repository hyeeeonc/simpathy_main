import prisma from '@/libs/prisma'
import { getSiteSetting } from '@/services/siteSettings'
import type { Prisma } from '@prisma/client'

export const qnaTypesSettingKey = 'qna-types'
const defaultQnaTypes = ['문학', '독서', '기타']

export function parseQnaTypes(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) return null
  const types: string[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item !== 'string') return null
    const name = item.trim()
    const key = name.normalize('NFKC').toLocaleLowerCase('ko-KR')
    if (!name || name.length > 50 || /[\r\n]/.test(name) || seen.has(key)) return null
    seen.add(key)
    types.push(name)
  }
  return types
}

export async function getQnaTypes() {
  return parseQnaTypes(await getSiteSetting(qnaTypesSettingKey)) ?? defaultQnaTypes
}

export async function getQnaFilterTypes(where: Prisma.qnapostWhereInput) {
  const [current, historical] = await Promise.all([
    getQnaTypes(),
    prisma.qnapost.groupBy({ by: ['post_qnatype'], where, orderBy: { post_qnatype: 'asc' } }),
  ])
  return Array.from(new Set([...current, ...historical.map(post => post.post_qnatype).filter(Boolean)]))
}

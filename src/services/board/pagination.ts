import prisma from '@/libs/prisma'
import type { Prisma } from '@prisma/client'

function buildConditions(
  boardId: number,
  searchText: unknown,
  searchType: unknown,
): Prisma.postWhereInput {
  if (searchType === 'fornotice') {
    return { board_id: boardId, user_id: '(알 수 없음)' }
  }

  const where: Prisma.postWhereInput = {
    NOT: { user_id: '(알 수 없음)' },
    ...(boardId !== 0 && { board_id: boardId }),
  }
  if (typeof searchText !== 'string' || !searchText) return where

  if (searchType === 'writer') {
    where.user_id = { contains: searchText }
  } else if (searchType === 'content') {
    where.OR = [
      { post_title: { contains: searchText } },
      { post_contents: { contains: searchText } },
    ]
  }

  return where
}

export async function getPaginatedPosts(
  boardId: number,
  page: number,
  pageSize: number,
  searchText: unknown,
  searchType: unknown,
) {
  const where = buildConditions(boardId, searchText, searchType)
  const [posts, totalPost] = await Promise.all([
    prisma.post.findMany({
      where,
      take: pageSize,
      skip: (page - 1) * pageSize,
      orderBy: [{ post_upload_time: 'desc' }, { post_id: 'desc' }],
    }),
    prisma.post.count({ where }),
  ])

  return { posts, totalPost }
}

import prisma from '@/libs/prisma'
import type { Prisma } from '@prisma/client'
import type { getBoardPermissions } from '@/services/grades'

type Permissions = Awaited<ReturnType<typeof getBoardPermissions>>

const listFields = {
  post_id: true, board_id: true, post_title: true,
  user_id: true, post_upload_time: true, isNotice: true,
} satisfies Prisma.postSelect

export function activePosts(permissions: Permissions): Prisma.postWhereInput {
  return {
    user_id: { not: '(알 수 없음)' },
    board: { makeup_type: null, ...permissions.where('board_read_auth') },
  }
}

export function getNotices(permissions: Permissions | null) {
  return prisma.post.findMany({
    where: {
      ...(permissions ? activePosts(permissions) : {
        user_id: { not: '(알 수 없음)' }, board_id: 13, board: { makeup_type: null },
      }),
      isNotice: true,
    },
    select: listFields,
    orderBy: { post_id: 'desc' },
  })
}

export async function getPaginatedPosts(
  boardId: number,
  page: number,
  pageSize: number,
  permissions: Permissions,
  search: unknown,
  searchType: unknown,
) {
  // Only the admin archive calls getArchivedNotices. URL parameters cannot select it.
  const where: Prisma.postWhereInput = {
    AND: [
      activePosts(permissions),
      boardId ? { board_id: boardId } : {},
      typeof search !== 'string' || !search ? {} :
        searchType === 'writer' ? { user_id: search } :
        searchType === 'content' ? { OR: [
          { post_title: { contains: search } }, { post_contents: { contains: search } },
        ] } : {},
    ],
  }
  const [rows, totalPost, notices] = await Promise.all([
    prisma.post.findMany({
      where, select: listFields, take: pageSize, skip: (page - 1) * pageSize,
      orderBy: boardId === 13 ? { post_id: 'desc' } : [{ post_upload_time: 'desc' }, { post_id: 'desc' }],
    }),
    prisma.post.count({ where }),
    page === 1 && !search ? getNotices(permissions) : [],
  ])
  const pinned = new Set(notices.map(post => post.post_id))
  return { posts: [...notices, ...rows.filter(post => !pinned.has(post.post_id))], totalPost }
}

export async function getArchivedNotices(page: number, pageSize: number) {
  const where = { board_id: 13, user_id: '(알 수 없음)' }
  const [posts, totalPost] = await Promise.all([
    prisma.post.findMany({
      where, select: listFields, take: pageSize, skip: (page - 1) * pageSize,
      orderBy: { post_id: 'desc' },
    }),
    prisma.post.count({ where }),
  ])
  return { posts, totalPost }
}

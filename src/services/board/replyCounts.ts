import prisma from '@/libs/prisma'

export async function withReplyCounts<Post extends { post_id: number }>(
  posts: Post[],
  boardType: 'general' | 'qna',
) {
  if (posts.length === 0) return []

  const query = {
    by: ['post_id' as const],
    _count: { post_id: true as const },
    where: { post_id: { in: posts.map(post => post.post_id) } },
  }
  const rows =
    boardType === 'qna'
      ? await prisma.qnareply.groupBy(query)
      : await prisma.reply.groupBy({
          ...query,
          where: { ...query.where, post: { board: { comments_enabled: true } } },
        })
  const counts = new Map(rows.map(row => [row.post_id, row._count.post_id]))

  return posts.map(post => ({
    ...post,
    replyCount: counts.get(post.post_id) ?? 0,
  }))
}

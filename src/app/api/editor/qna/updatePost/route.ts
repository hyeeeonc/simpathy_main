import { cleanContents, validTitle } from '@/services/richText'
import { isId } from '@/services/access'
import { qnaTargets } from '@/services/board/qnaFilters'
import { getQnaAccess } from '@/services/board/qnaAccess'
import { activeQuestionWhere } from '@/services/board/qnaArchive'
import prisma from '@/libs/prisma'
import { getQnaTypes } from '@/services/board/qnaTypes'
import getCurrentUser from '@/services/getCurrentUser'
import { Prisma } from '@prisma/client'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (!(await getQnaAccess(currentUser.grade_id)).write) return new Response(null, { status: 403 })

  const { post_qnatype, post_id, post_qnatarget, post_title, post_contents: raw } =
    await request.json().catch(() => null) ?? {}
  const post_contents = cleanContents(raw)
  if (!post_contents || !validTitle(post_title) || !isId(post_id) || !qnaTargets.some(t => t.value === post_qnatarget)) {
    return new Response(null, { status: 400 })
  }

  if (typeof post_qnatype !== 'string' || post_qnatype.length > 50) {
    return new Response(null, { status: 400 })
  }
  const isCurrentType = (await getQnaTypes()).includes(post_qnatype)
  const where = { post_id, is_archived: activeQuestionWhere.is_archived, user_id: currentUser.user_id }
  if (!isCurrentType) {
    const existing = await prisma.qnapost.findUnique({ where, select: { post_qnatype: true } })
    if (!existing) return new Response(null, { status: 404 })
    if (existing.post_qnatype !== post_qnatype) return new Response(null, { status: 400 })
  }

  try {
    const post = await prisma.qnapost.update({
      where: { ...where, ...(isCurrentType ? {} : { post_qnatype }) },
      data: {
        post_qnatype: isCurrentType ? post_qnatype : undefined,
        post_qnatarget,
        post_title,
        post_contents,
        post_update_time: new Date(),
      },
    })
    return Response.json(post)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return new Response(null, { status: 404 })
    }
    throw error
  }
}

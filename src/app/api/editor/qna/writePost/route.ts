import { getMembershipLevel } from '@/services/grades'
import prisma from '@/libs/prisma'
import { getQnaTypes } from '@/services/board/qnaTypes'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if ((await getMembershipLevel(currentUser.grade_id)) >= 6) return new Response(null, { status: 403 })

  const { post_qnatype, post_qnatarget, post_title, post_contents } =
    await request.json()

  if (!(await getQnaTypes()).includes(post_qnatype)) {
    return new Response(null, { status: 400 })
  }

  const post = await prisma.qnapost.create({
    data: {
      post_qnatype,
      post_qnatarget,
      post_isAnswered: 0,
      user_id: currentUser.user_id,
      post_title,
      post_contents,
      post_upload_time: new Date(),
    },
  })

  if (!post) return new Response(null, { status: 404 })
  const responseBody = JSON.stringify(post)

  return new Response(responseBody, {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

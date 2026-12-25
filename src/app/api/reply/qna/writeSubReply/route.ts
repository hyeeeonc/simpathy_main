import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })

  const { post_id, reply_content, origin_id } = await request.json()

  const reply = await prisma.qnareply.create({
    data: {
      user_id: currentUser.user_id,
      post_id: post_id,
      reply_content: reply_content,
      origin_id: origin_id,
      reply_upload_time: new Date(),
    },
  })

  if (!reply) return new Response(null, { status: 404 })
  return new Response(null, { status: 200 })
}

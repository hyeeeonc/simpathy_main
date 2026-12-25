import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { Prisma } from '@prisma/client'

export async function PUT(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })

  const { board_id, post_id, post_title, post_contents } = await request.json()

  try {
    const post = await prisma.post.update({
      where: { post_id, user_id: currentUser.user_id },
      data: {
        board_id,
        post_title,
        post_contents,
        post_upload_time: new Date(),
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

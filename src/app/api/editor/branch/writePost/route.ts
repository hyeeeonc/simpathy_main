import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) return new Response(null, { status: 401 })
  if (currentUser.grade_id !== 1) return new Response(null, { status: 403 })

  const { branch_id, post_title, post_contents } = await request.json()

  const post = await prisma.branchpost.create({
    data: {
      branch_id,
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

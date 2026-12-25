import { signJwtAccessToken } from '@/libs/jwt'
import { signInUser } from '@/services/signInUser'
import { SigninRequest } from '@/types/auth'

export async function POST(request: Request) {
  const body: SigninRequest = await request.json()

  const user = await signInUser(body.user_id, body.user_pw)
  if (!user) return new Response(JSON.stringify(null))

  return new Response(
    JSON.stringify({
      email: user.email,
      accessToken: signJwtAccessToken({ user_id: user.id }),
    }),
  )
}

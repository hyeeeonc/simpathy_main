import { signInUser } from '@/services/signInUser'
import { SigninRequest } from '@/types/auth'

export async function POST(request: Request) {
  const body: SigninRequest = await request.json()

  const user = await signInUser(body.user_id, body.user_pw)
  return new Response(JSON.stringify(user))
}

import { writeQnaReply } from '@/services/board/writeQnaReply'

export async function POST(request: Request) {
  return writeQnaReply(request, true)
}

import { writeReply } from '@/services/board/writeReply'

export function POST(request: Request) {
  return writeReply(request, true)
}

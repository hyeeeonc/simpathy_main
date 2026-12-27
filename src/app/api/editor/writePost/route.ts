import { savePost } from '@/services/board/savePost'

export function POST(request: Request) {
  return savePost(request, false)
}

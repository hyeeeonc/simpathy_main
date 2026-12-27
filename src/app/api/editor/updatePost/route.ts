import { savePost } from '@/services/board/savePost'

export function PUT(request: Request) {
  return savePost(request, true)
}

import { setNotice } from '@/services/board/setNotice'

export function PUT(request: Request) {
  return setNotice(request, false)
}

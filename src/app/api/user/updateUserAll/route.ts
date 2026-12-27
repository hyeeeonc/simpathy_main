import { manageUsers } from '@/services/users'

export function PUT(request: Request) {
  return manageUsers(request, 'update', true)
}

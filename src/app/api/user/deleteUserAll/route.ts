import { manageUsers } from '@/services/users'

export function DELETE(request: Request) {
  return manageUsers(request, 'delete', true)
}

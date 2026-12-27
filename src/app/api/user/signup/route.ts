import { manageUsers } from '@/services/users'

export function POST(request: Request) {
  return manageUsers(request, 'signup')
}

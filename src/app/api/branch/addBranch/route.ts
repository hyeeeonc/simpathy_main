import getCurrentUser from '@/services/getCurrentUser'
import { canManageBranches, isBranchWriteConflict, parseBranchName, saveBranchName } from '@/services/adminBranch'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!canManageBranches(user)) {
    return Response.json({ message: '지점을 추가할 권한이 없습니다.' }, { status: user ? 403 : 401 })
  }

  const body = await request.json().catch(() => null)
  const name = parseBranchName(body?.branch_name)
  if (!name) return Response.json({ message: '지점 이름을 1~50자로 입력해 주세요.' }, { status: 400 })

  try {
    const branch = await saveBranchName(name)
    if (!branch) return Response.json({ message: '이미 사용 중인 지점 이름입니다.' }, { status: 409 })
    return Response.json(branch)
  } catch (error) {
    if (!isBranchWriteConflict(error)) throw error
    return Response.json({ message: '지점 정보가 변경되었습니다. 다시 시도해 주세요.' }, { status: 409 })
  }
}

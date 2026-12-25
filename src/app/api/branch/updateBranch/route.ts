import getCurrentUser from '@/services/getCurrentUser'
import {
  canManageBranches, isBranchId, isBranchWriteConflict, parseBranchName, reservedBranchId, saveBranchName,
} from '@/services/adminBranch'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!canManageBranches(user)) {
    return Response.json({ message: '지점을 수정할 권한이 없습니다.' }, { status: user ? 403 : 401 })
  }

  const body = await request.json().catch(() => null)
  const branch_id: unknown = body?.branch_id
  const name = parseBranchName(body?.branch_name)
  if (!isBranchId(branch_id) || !name) {
    return Response.json({ message: '지점과 지점 이름을 확인해 주세요.' }, { status: 400 })
  }
  if (branch_id === reservedBranchId) {
    return Response.json({ message: '운영자 지점은 고정입니다.' }, { status: 409 })
  }

  try {
    const branch = await saveBranchName(name, branch_id)
    if (branch === null) return Response.json({ message: '해당 지점이 없습니다.' }, { status: 404 })
    if (branch === false) return Response.json({ message: '이미 사용 중인 지점 이름입니다.' }, { status: 409 })
    return Response.json(branch)
  } catch (error) {
    if (!isBranchWriteConflict(error)) throw error
    return Response.json({ message: '지점 정보가 변경되었습니다. 다시 시도해 주세요.' }, { status: 409 })
  }
}

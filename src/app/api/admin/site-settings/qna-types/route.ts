import getCurrentUser from '@/services/getCurrentUser'
import { parseQnaTypes, qnaTypesSettingKey } from '@/services/board/qnaTypes'
import { saveSiteSetting } from '@/services/siteSettings'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || user.grade_id !== 1) {
    return Response.json({ message: '운영자만 질문유형을 수정할 수 있습니다.' }, { status: user ? 403 : 401 })
  }

  const types = parseQnaTypes(await request.json().catch(() => null))
  if (!types) {
    return Response.json({ message: '유형을 1개 이상 30개 이하로 입력해 주세요. 각 유형은 중복 없이 50자까지 가능합니다.' }, { status: 400 })
  }
  await saveSiteSetting(qnaTypesSettingKey, types)
  return Response.json(types)
}

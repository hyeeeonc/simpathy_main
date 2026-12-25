import getCurrentUser from '@/services/getCurrentUser'
import { contentSettingKey, parseSiteContent, saveSiteSetting } from '@/services/siteSettings'
import { NextResponse } from 'next/server'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (!user || user.grade_id !== 1) {
    return NextResponse.json({ message: '운영자만 설정을 수정할 수 있습니다.' }, { status: user ? 403 : 401 })
  }

  const content = parseSiteContent(await request.json().catch(() => null))
  if (!content) {
    return NextResponse.json({ message: '안내문 길이와 SNS 주소를 확인해 주세요.' }, { status: 400 })
  }

  await saveSiteSetting(contentSettingKey, content)
  return NextResponse.json(content)
}

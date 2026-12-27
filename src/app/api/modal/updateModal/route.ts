import { cleanContents } from '@/services/richText'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export async function PUT(request: Request) {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) {
    return Response.json({ message: '운영자만 팝업 공지를 수정할 수 있습니다.' }, { status: user ? 403 : 401 })
  }

  const body = await request.json().catch(() => null)
  const modal_contents = cleanContents(body?.modal_contents)
  const { modal_endtime } = body ?? {}
  if (typeof modal_contents !== 'string' || !modal_contents.trim() || modal_contents.trim() === '<p><br></p>') {
    return Response.json({ message: '공지 내용을 입력해 주세요.' }, { status: 400 })
  }
  if (Buffer.byteLength(modal_contents, 'utf8') > 65535) {
    return Response.json({ message: '공지 내용이 너무 깁니다.' }, { status: 400 })
  }
  const endTime = typeof modal_endtime === 'string' ? new Date(modal_endtime) : null
  if (!endTime || Number.isNaN(endTime.getTime())) {
    return Response.json({ message: '만료 시간을 확인해 주세요.' }, { status: 400 })
  }

  const data = { modal_contents, modal_endtime: endTime }
  const popup = await prisma.modal.upsert({
    where: { modal_id: 1 },
    update: data,
    create: { modal_id: 1, modal_is_active: true, ...data },
  })
  return Response.json(popup)
}

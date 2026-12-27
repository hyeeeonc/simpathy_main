import { boundedBody } from '@/services/uploads'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'
import { imageDevices, imageLimit, isLandingImageSlot } from '@/services/landingImageSpecs'
import { readLandingImage } from '@/services/landingImages'
import { NextResponse } from 'next/server'

export async function PUT(request: Request, { params }: { params: Promise<{ slot: string }> }) {
  const user = await getCurrentUser()
  if (!user || user.grade_id !== 1) {
    return NextResponse.json({ message: '운영자만 이미지를 수정할 수 있습니다.' }, { status: user ? 403 : 401 })
  }
  const { slot } = await params
  if (!isLandingImageSlot(slot)) return new Response(null, { status: 404 })

  const data = await boundedBody(request, 2 * imageLimit + 16 * 1024)
  if (!data) {
    return NextResponse.json({ message: '이미지 한 장은 2MB 이하여야 합니다.' }, { status: 413 })
  }
  const form = await data.formData().catch(() => null)
  const desktop = await readLandingImage(form?.get('desktop') ?? null)
  const mobile = await readLandingImage(form?.get('mobile') ?? null)
  if (!desktop || !mobile) {
    return NextResponse.json({ message: 'PC와 모바일 JPG 또는 PNG 이미지를 각각 2MB 이하로 선택해 주세요.' }, { status: 400 })
  }

  const images = { desktop, mobile }
  const updated_at = new Date()
  await prisma.$transaction(imageDevices.map(device => {
    const image = { ...images[device], updated_at }
    return prisma.landing_image.upsert({
      where: { slot_device: { slot, device } },
      create: { slot, device, ...image },
      update: image,
    })
  }))
  return NextResponse.json({ ok: true })
}

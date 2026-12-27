import prisma from '@/libs/prisma'
import { isImageDevice, isLandingImageSlot } from '@/services/landingImageSpecs'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slot: string; device: string }> },
) {
  const { slot, device } = await params
  if (!isLandingImageSlot(slot) || !isImageDevice(device)) return new Response(null, { status: 404 })

  const image = await prisma.landing_image.findUnique({ where: { slot_device: { slot, device } } })
  if (!image) return new Response(null, { status: 404 })

  const url = new URL(request.url)
  const disposition = url.searchParams.has('download') ? 'attachment' : 'inline'
  const extension = image.content_type === 'image/png' ? 'png' : 'jpg'
  const version = image.updated_at.getTime().toString()
  return new Response(new Uint8Array(image.content), {
    headers: {
      'Content-Type': image.content_type,
      'Content-Disposition': `${disposition}; filename="${slot}-${device}.${extension}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': url.searchParams.get('v') === version ? 'public, max-age=86400' : 'no-store',
    },
  })
}

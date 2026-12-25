import prisma from '@/libs/prisma'
import {
  imageLimit,
  isImageDevice,
  isLandingImageSlot,
  landingImageSpecs,
  type LandingImageManifest,
} from './landingImageSpecs'

function originalImage(path: string) {
  return { src: path, download: path }
}

export async function getLandingImages(): Promise<LandingImageManifest> {
  const images = {
    banner: { desktop: originalImage(landingImageSpecs.banner.desktop.path), mobile: originalImage(landingImageSpecs.banner.mobile.path) },
    timetable: { desktop: originalImage(landingImageSpecs.timetable.desktop.path), mobile: originalImage(landingImageSpecs.timetable.mobile.path) },
    books: { desktop: originalImage(landingImageSpecs.books.desktop.path), mobile: originalImage(landingImageSpecs.books.mobile.path) },
  }
  const rows = await prisma.landing_image.findMany({
    select: { slot: true, device: true, updated_at: true },
  })
  for (const { slot, device, updated_at } of rows) {
    if (!isLandingImageSlot(slot) || !isImageDevice(device)) continue
    const src = `/api/site-settings/images/${slot}/${device}?v=${updated_at.getTime()}`
    images[slot][device] = { src, download: `${src}&download=1` }
  }
  return images
}

export async function readLandingImage(file: FormDataEntryValue | null) {
  if (!file || typeof file === 'string' || file.size < 12 || file.size > imageLimit) return null

  const content = Buffer.from(await file.arrayBuffer())
  if (content[0] === 0xff && content[1] === 0xd8 && content[2] === 0xff &&
      content.at(-2) === 0xff && content.at(-1) === 0xd9) {
    return { content, content_type: 'image/jpeg' }
  }
  if (content.length >= 45 &&
      content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
      content.toString('ascii', 12, 16) === 'IHDR' &&
      content.toString('ascii', content.length - 8, content.length - 4) === 'IEND' &&
      content.readUInt32BE(16) > 0 && content.readUInt32BE(20) > 0) {
    return { content, content_type: 'image/png' }
  }
  return null
}

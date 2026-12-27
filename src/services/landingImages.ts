import { readImage } from './uploads'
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
  const image = await readImage(file, imageLimit, ['jpeg', 'png'])
  return image && { content: image.content, content_type: image.content_type }
}

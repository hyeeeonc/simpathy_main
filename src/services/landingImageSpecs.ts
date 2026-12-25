export const landingImageSpecs = {
  banner: {
    label: '홈 배너',
    desktop: { path: '/images/landing/banner.jpg', width: 2400, height: 650 },
    mobile: { path: '/images/landing/banner_mobile.jpg', width: 1200, height: 700 },
  },
  timetable: {
    label: '시간표',
    desktop: { path: '/images/landing/timetable.jpg', width: 1600, height: 2191 },
    mobile: { path: '/images/landing/timetable_mobile.jpg', width: 1200, height: 1633 },
  },
  books: {
    label: '교재 안내',
    desktop: { path: '/images/landing/books.png', width: 1200, height: 1200 },
    mobile: { path: '/images/landing/books.png', width: 1200, height: 1200 },
  },
} as const

export type LandingImageSlot = keyof typeof landingImageSpecs
export const landingImageSlots = Object.keys(landingImageSpecs) as LandingImageSlot[]
export const imageDevices = ['desktop', 'mobile'] as const
export type ImageDevice = typeof imageDevices[number]
export type LandingImageManifest = Record<LandingImageSlot, Record<ImageDevice, { src: string; download: string }>>
export const imageLimit = 2 * 1024 * 1024

export function isLandingImageSlot(slot: string): slot is LandingImageSlot {
  return Object.hasOwn(landingImageSpecs, slot)
}

export function isImageDevice(device: string): device is ImageDevice {
  return device === 'desktop' || device === 'mobile'
}

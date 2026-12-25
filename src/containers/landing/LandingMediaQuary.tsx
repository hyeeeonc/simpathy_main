import type { ImageDevice } from '@/services/landingImageSpecs'

export default function LandingImage({
  images,
  alt,
  className,
}: {
  images: Record<ImageDevice, { src: string }>
  alt: string
  className?: string
}) {
  return (
    <picture className={className}>
      <source media="(max-width: 767px)" srcSet={images.mobile.src} />
      <img src={images.desktop.src} alt={alt} className="block h-auto w-full" />
    </picture>
  )
}

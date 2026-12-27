import { safeHtml } from '@/services/richText'
import prisma from '@/libs/prisma'
import SiteSettingsWorkspace from '@/containers/admin/site-settings/SiteSettingsWorkspace'
import { getQnaTypes } from '@/services/board/qnaTypes'
import getCurrentUser from '@/services/getCurrentUser'
import { getLandingImages } from '@/services/landingImages'
import { getSiteContent } from '@/services/siteSettings'

export default async function SiteSettingsPage({
  searchParams: pending,
}: {
  searchParams: Promise<{ section?: string | string[] }>
}) {
  const searchParams = await pending
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return <p className="my-12 text-center">운영자만 접근할 수 있습니다.</p>

  const [content, images, qnaTypes, modal] = await Promise.all([
    getSiteContent(),
    getLandingImages(),
    getQnaTypes(),
    prisma.modal.findUnique({
      where: { modal_id: 1 },
      select: { modal_contents: true, modal_endtime: true },
    }),
  ])

  return (
    <SiteSettingsWorkspace
      section={searchParams.section}
      content={content}
      images={images}
      qnaTypes={qnaTypes}
      popup={modal && { ...modal, modal_contents: safeHtml(modal.modal_contents), modal_endtime: modal.modal_endtime.toISOString() }}
    />
  )
}

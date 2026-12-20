import Link from 'next/link'
import SiteSettingsForm from '@/containers/admin/site-settings/SiteSettingsForm'
import { getQnaTypes } from '@/services/board/qnaTypes'
import getCurrentUser from '@/services/getCurrentUser'
import { getLandingImages } from '@/services/landingImages'
import { getSiteContent } from '@/services/siteSettings'

export default async function SiteSettingsPage() {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return <p className="my-12 text-center">운영자만 접근할 수 있습니다.</p>

  const [content, images, qnaTypes] = await Promise.all([getSiteContent(), getLandingImages(), getQnaTypes()])
  return (
    <main className="mx-auto my-12 max-w-4xl space-y-6">
      <Link href="/mypage" className="text-sm underline">마이페이지로</Link>
      <h1 className="text-3xl font-bold">사이트 설정</h1>
      <SiteSettingsForm content={content} images={images} qnaTypes={qnaTypes} />
    </main>
  )
}

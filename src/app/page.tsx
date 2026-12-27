import Image from 'next/image'
import { formatSeoulDate } from '@/utils/date'
import MainNoticeBoard from '@/containers/board/MainNoticeBoard'
import LandingImage from '@/containers/landing/LandingMediaQuary'
import LandingModal from '@/containers/landing/LandingModal'
import { getBoardPermissions } from '@/services/grades'
import { getNotices } from '@/services/board/pagination'
import getCurrentUser from '@/services/getCurrentUser'
import { getLandingImages } from '@/services/landingImages'

export default async function Home() {
  const [currentUser, images] = await Promise.all([getCurrentUser(), getLandingImages()])
  const permissions = currentUser ? await getBoardPermissions(currentUser.grade_id) : null
  const noticePosts = await getNotices(permissions)

  const formattedPosts = noticePosts.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      {currentUser && <LandingModal userId={currentUser.user_id} />}
      <LandingImage images={images.banner} alt="홈 배너" className="relative left-1/2 -mx-[50vw] block w-screen" />
      <br />
      <br />
      <br />
      <h1 className="text-2xl font-bold md:text-3xl">공지사항</h1>
      <br />
      <MainNoticeBoard posts={formattedPosts} />
      <LandingImage images={images.timetable} alt="시간표" />
      <div className="flex flex-wrap items-center justify-between">
        <Image unoptimized width={1200} height={1200} src="/images/landing/epilog.png" alt="에필로그" className="w-1/2" />
        <LandingImage images={images.books} alt="교재 안내" className="block w-1/2" />
      </div>
    </>
  )
}

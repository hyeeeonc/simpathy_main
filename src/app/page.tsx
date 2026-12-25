import { formatSeoulDate } from '@/utils/date'
// import SignInButton from '@/containers/auth/SignInButton'
import MainNoticeBoard from '@/containers/board/MainNoticeBoard'
import {
  LandingBanner,
  LandingTimetable,
} from '@/containers/landing/LandingMediaQuary'
import LandingBranches from '@/containers/landing/LandingBranches'
import LandingMainImage from '@/containers/landing/LandingMainImage'
import LandingModal from '@/containers/landing/LandingModal'
import LandingPosts from '@/containers/landing/LandingPosts'
import LandingWebtoon from '@/containers/landing/LandingWebtoon'
import prisma from '@/libs/prisma'
import getCurrentUser from '@/services/getCurrentUser'

export default async function Home() {
  const currentUser = await getCurrentUser()
  const noticePosts = await prisma.post.findMany({
    where: { isNotice: true },
    orderBy: {
      post_upload_time: 'desc',
    },
  })

  const formattedPosts = noticePosts.map(post => ({
    ...post,
    formattedDate: formatSeoulDate(post.post_upload_time),
  }))

  return (
    <>
      {currentUser && <LandingModal />}
      {/* <img src="/images/landing/Head.jpeg" className="w-full" /> */}
      {/* <LandingMainImage /> */}

      {/* <div
        style={{
          margin: '0 -50vw',
          position: 'relative',
          left: '50%',
          width: '100vw',
        }}
      >
        <img
          src="/images/landing/banner.jpg"
          style={{ width: '100vw', height: 'auto' }}
        />
        
      </div> */}
      <LandingBanner />
      {/* 공지사항 */}
      <>
        <br />
        <br />
        <br />

        <h1 className="text-2xl font-bold md:text-3xl">공지사항</h1>
        <br />
        <MainNoticeBoard posts={formattedPosts} />
      </>

      {/* <img src="/images/landing/timetable.jpg" className="w-full" /> */}
      <LandingTimetable />
      <div className="flex justify-between items-center flex-wrap">
        <img src="/images/landing/epilog.png" className="w-1/2" />
        <img src="/images/landing/books.png" className="w-1/2" />
        {/* <img src="/images/landing/epilog.png" className="w-1/2 mob:w-1/3" />
        <img src="/images/landing/books.png" className="w-1/2 mob:w-1/3" /> */}
        {/* <LandingWebtoon /> */}
      </div>

      {/* <LandingPosts /> */}

      {/* <LandingBranches /> */}
    </>
  )
}

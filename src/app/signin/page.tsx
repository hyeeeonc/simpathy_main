import Image from 'next/image'
import SignInForm from '@/containers/auth/SignInForm'
import { getSiteContent } from '@/services/siteSettings'

export default async function Login() {
  const { notices } = await getSiteContent()
  return (
    <div className="flex flex-wrap w-full mt-[50px] mb-[100px]">
      <div className="flex flex-col w-full md:w-2/3">
        <div className="flex justify-center pt-12 md:justify-start md:pl-12 md:-mb-24"></div>
        <div className="flex flex-col justify-center px-8 pt-8 my-auto md:justify-start md:pt-0 md:px-24 lg:px-32">
          <p className="text-3xl text-center font-bold">반갑습니다</p>
          <SignInForm />
          {notices.login && (
            <div className="mt-5 w-full whitespace-pre-line text-center text-[0.8rem] text-gray-600">
              {notices.login}
            </div>
          )}
        </div>
      </div>
      <div className="w-1/3 shadow-2xl flex items-center justify-center md:h-[800px] overflow-hidden">
        <Image unoptimized loading="eager" width={750} height={1100} alt=""
          className="hidden object-cover w-full h-screen md:block"
          src="/images/signin/login.jpg"
        />
      </div>
    </div>
  )
}

import Link from 'next/link'
import { Suspense } from 'react'
import { HeaderButtons } from '@/components/Buttons'
import { SignInButton, SignOutButton } from '../auth/SignButtons'
import getCurrentUser from '@/services/getCurrentUser'
import NotificationBell from './NotificationBell'

const Header = async () => {
  const currentUser = await getCurrentUser()
  return (
    <header className="w-full h-24 relative">
      <div className="flex h-full items-center justify-between">
        <Link href={'/'} className="min-w-0 flex-1">
          {/* <img
            className="w-32 md:w-40 cursor-pointer transition-all duration-300 ease-out hover:opacity-70"
            src="/images/common/logo_ch.png"
            alt="logo"
          /> */}
          <svg
            className="w-full max-w-[128px] md:max-w-[160px] cursor-pointer transition-all duration-300 ease-out hover:opacity-70"
            xmlns="http://www.w3.org/2000/svg"
            version="1.1"
            viewBox="0 0 770.14 85.34"
          >
            <defs>
              <style>
                {`.st0 {
        fill: #231815;
      }`}
              </style>
            </defs>
            <path
              className="st0"
              d="M62.76,56.56c0,6.5-2.53,12.11-7.59,16.81-5.06,4.7-11.25,7.04-18.58,7.04s-13.44-2.36-18.5-7.08c-5.06-4.72-7.59-10.43-7.59-17.13h15.18c0,2.65,1.11,4.84,3.33,6.58,2.07,1.64,4.6,2.46,7.59,2.46s5.57-.83,7.73-2.5c2.17-1.66,3.25-3.72,3.25-6.18,0-4.62-3.95-7.4-11.85-8.31-6.65-.77-12.02-2.82-16.12-6.14-4.72-3.85-7.08-9.03-7.08-15.54,0-5.97,2.35-11.14,7.05-15.5s10.37-6.54,17.02-6.54,12.51,2.16,17.13,6.47c4.62,4.31,6.94,9.63,6.94,15.94h-15.18c0-2.17-.89-3.95-2.67-5.35-1.73-1.26-3.81-1.88-6.22-1.88s-4.46.63-6.14,1.88c-1.83,1.35-2.75,3.01-2.75,4.98,0,3.67,3.25,5.88,9.76,6.65,7.28.87,13.18,3.16,17.71,6.87,5.06,4.24,7.59,9.73,7.59,16.48Z"
            />
            <path className="st0" d="M86.61,78.97h-15.18V5.97h15.18v73Z" />
            <path
              className="st0"
              d="M176.24,78.97h-15.18v-42.07l-17.42,42.07h-15.04l-17.42-42.07v42.07h-15.18V5.97h18.8l21.4,51.48,21.32-51.48h18.72v73Z"
            />
            <path
              className="st0"
              d="M270.35,69.06c-7.71,7.57-16.79,11.35-27.25,11.35s-19.4-3.71-26.82-11.13c-7.42-7.42-11.13-16.36-11.13-26.82s3.71-19.46,11.13-26.86c7.42-7.39,16.36-11.09,26.82-11.09s19.42,3.76,27.18,11.28l-10.84,10.92c-4.53-4.68-9.97-7.02-16.33-7.02s-11.63,2.22-16.08,6.65c-4.46,4.43-6.69,9.8-6.69,16.12s2.23,11.63,6.69,16.08c4.46,4.46,9.82,6.69,16.08,6.69s11.76-2.36,16.33-7.08l10.92,10.91Z"
            />
            <path
              className="st0"
              d="M330.42,78.97h-15.18v-28.92h-22.77v28.92h-15.18V5.97h15.18v28.91h22.77V5.97h15.18v73Z"
            />
            <path
              className="st0"
              d="M410.29,78.97h-16.32l-7.16-18.07h-25.82l-7.16,18.07h-16.41l28.91-73h15.03l28.91,73ZM380.64,45.72l-6.7-17.31-6.93,17.31h13.64Z"
            />
            <path
              className="st0"
              d="M475.85,78.97h-14.99l-28.38-44.54v44.54h-15.18V5.97h15.03l28.34,44.45V5.97h15.18v73Z"
            />
            <path
              className="st0"
              d="M601.76,5.97l-20.89,73h-14.93l-12.71-44.39-12.64,44.39h-15.08l-20.89-73h15.79l12.7,44.13,12.57-44.13h15.03l12.75,44.27,12.59-44.27h15.71Z"
            />
            <path
              className="st0"
              d="M677.51,42.47c0,10.46-3.7,19.39-11.09,26.82-7.4,7.42-16.35,11.13-26.85,11.13s-19.4-3.71-26.82-11.13c-7.42-7.42-11.13-16.36-11.13-26.82s3.71-19.46,11.13-26.86c7.42-7.39,16.36-11.09,26.82-11.09s19.45,3.7,26.85,11.09c7.39,7.4,11.09,16.35,11.09,26.86ZM662.33,42.47c0-6.32-2.22-11.69-6.65-16.12-4.44-4.43-9.81-6.65-16.12-6.65s-11.63,2.22-16.08,6.65c-4.46,4.43-6.69,9.8-6.69,16.12s2.23,11.63,6.69,16.08c4.46,4.46,9.82,6.69,16.08,6.69s11.68-2.23,16.12-6.69c4.43-4.46,6.65-9.82,6.65-16.08Z"
            />
            <path
              className="st0"
              d="M759.91,42.47c0,10.46-3.7,19.39-11.09,26.82-7.4,7.42-16.35,11.13-26.85,11.13s-19.4-3.71-26.82-11.13c-7.42-7.42-11.13-16.36-11.13-26.82s3.71-19.46,11.13-26.86c7.42-7.39,16.36-11.09,26.82-11.09s19.45,3.7,26.85,11.09c7.39,7.4,11.09,16.35,11.09,26.86ZM744.73,42.47c0-6.32-2.22-11.69-6.65-16.12-4.44-4.43-9.81-6.65-16.12-6.65s-11.63,2.22-16.08,6.65c-4.46,4.43-6.69,9.8-6.69,16.12s2.23,11.63,6.69,16.08c4.46,4.46,9.82,6.69,16.08,6.69s11.68-2.23,16.12-6.69c4.43-4.46,6.65-9.82,6.65-16.08Z"
            />
          </svg>
        </Link>
        <div className="flex shrink-0 items-center">
          {currentUser && (
            <Suspense fallback={null}>
              <NotificationBell key={currentUser.user_id} />
            </Suspense>
          )}
          <Link className="mx-1 md:mx-2" href={'/mypage'}>
            <HeaderButtons>마이페이지</HeaderButtons>
          </Link>
          {currentUser ? <SignOutButton /> : <SignInButton />}

          <div className="w-[34px] mob:w-[50px]"></div>
        </div>
      </div>
      {/* <div className="absolute flex inset-x-0 bottom-0 h-2 bg-black">
        <div
          className="w-1/5 bg-sky-600"
          style={{ backgroundColor: 'rgb(2 132 199)' }}
        ></div>
        <div className="w-4/5 bg-teal-500"></div>
      </div> */}
    </header>
  )
}

export default Header

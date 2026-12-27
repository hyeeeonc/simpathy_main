import '../styles/reset.css'
import '../styles/global.css'
import 'react-quill-new/dist/quill.snow.css'

import type { Metadata } from 'next'
import '@fontsource-variable/noto-sans-kr'
import 'quill-resize-module/dist/resize.css'
import StyledComponentsRegistry from '@/libs/registry'


import { ReviewLoginProvider } from '@/containers/auth/SignInForm'
import { inMaintenance } from '@/services/maintenance'
import getCurrentUser from '@/services/getCurrentUser'
import Header from '@/containers/common/Header'
import { BoardMenuProvider } from '@/containers/common/NavBar/BoardMenu'
import NavBarProvider from '@/containers/common/NavBar/NavBarProvider'
import Footer from '@/containers/common/Footer'

export const metadata: Metadata = {
  other: { google: 'notranslate' },
  icons: { icon: '/favicon.ico' },
  metadataBase: new URL('https://simchanwoo.com'),
  title: '심찬우의 공감연구소',
  description: '우리, 마지막이라는 이름으로',
  openGraph: {
    title: '심찬우의 공감연구소',
    description: '우리, 마지막이라는 이름으로',
    images: {
      url: '/images/common/openg.png',
    },
  },
  twitter: {
    title: '심찬우의 공감연구소',
    description: '우리, 마지막이라는 이름으로',
    images: {
      url: '/images/common/openg.png',
    },
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const review = inMaintenance()
  const loginOnly = review && !await getCurrentUser()
  return (
    <html lang="ko">
      <body style={{ fontFamily: "'Noto Sans KR Variable', sans-serif" }}>
        <StyledComponentsRegistry>
          <ReviewLoginProvider enabled={review}>
            {loginOnly ? <main className="mx-auto max-w-5xl px-4">{children}</main> : (
              <BoardMenuProvider>
                <div className="total-container">
                  <div className="main-container">
                    <Header />
                    {children}
                    <Footer />
                  </div>
                  <NavBarProvider />
                </div>
              </BoardMenuProvider>
            )}
          </ReviewLoginProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  )
}

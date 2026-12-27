import { getToken } from 'next-auth/jwt'
import { NextRequest, NextResponse } from 'next/server'
import { inMaintenance, maintenanceAccess } from '@/services/maintenance'
import { accountVersion } from '@/services/credentials'
import prisma from '@/libs/prisma'

async function reviewer(req: NextRequest) {
  try {
    const token = await getToken({ req })
    if (!token?.email || !token.version) return false
    const user = await prisma.user.findUnique({
      where: { user_id: token.email },
      select: { user_id: true, grade_id: true, user_pw: true },
    })
    return !!user && maintenanceAccess(user) && token.version === accountVersion(user.user_pw)
  } catch {
    return false
  }
}

export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const api = pathname.startsWith('/api/')
  if (api && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.get('origin')
    const allowed = new URL(process.env.NEXTAUTH_URL || req.url).origin
    const local = process.env.NODE_ENV === 'development' && origin === 'http://' + req.headers.get('host')
    if (req.headers.get('sec-fetch-site') === 'cross-site' || (origin && origin !== allowed && !local)) {
      return new NextResponse(null, { status: 403 })
    }
  }

  if (inMaintenance()) {
    if (pathname.startsWith('/api/auth/')) return NextResponse.next()
    const loggedIn = await reviewer(req)
    if (pathname === '/signin') {
      return loggedIn ? NextResponse.redirect(new URL('/', process.env.NEXTAUTH_URL)) : NextResponse.next()
    }
    if (loggedIn) return NextResponse.next()
    if (api) return new NextResponse(null, { status: 401 })
    // Nginx serves the existing notice without changing the requested URL.
    return new NextResponse('서비스 점검 중입니다.', {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Accel-Redirect': '/_maintenance.html',
        'Cache-Control': 'private, no-store',
      },
    })
  }

  if (api || pathname === '/' || pathname === '/signin' || await getToken({ req })) return NextResponse.next()
  const login = new URL('/signin', req.url)
  login.searchParams.set('callbackUrl', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/', '/signin', '/api/:path*', '/mypage/:path*', '/admin/:path*', '/editor/:path*', '/board/:path*'],
}

import NextAuth from 'next-auth/next'
import CredentialsProvider from 'next-auth/providers/credentials'
import { signInUser } from '@/services/signInUser'

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      // The name to display on the sign in form (e.g. "Sign in with...")
      name: 'Credentials',
      // `credentials` is used to generate a form on the sign in page.
      // You can specify which fields should be submitted, by adding keys to the `credentials` object.
      // e.g. domain, username, password, 2FA token, etc.
      // You can pass any HTML attribute to the <input> tag through the object.
      credentials: {
        user_id: { label: '계정', type: 'text' },
        user_pw: { label: '비밀번호', type: 'password' },
        review_code: { label: '검수 코드', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials) return null
        try {
          return await signInUser(credentials.user_id, credentials.user_pw, credentials.review_code)
        } catch {
          throw new Error('로그인 처리 중 오류가 발생했습니다.')
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 3 * 24 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, user }) {
      const email = user?.email ?? token.email
      if (!email) throw new Error('세션의 사용자 ID가 없습니다.')

      // Replace legacy token payloads when NextAuth refreshes the session.
      return {
        version: user && 'version' in user ? user.version : token.version,
        sub: user?.id ?? token.sub ?? email,
        email,
        name: user?.name ?? token.name,
      }
    },

    async session({ session, token }) {
      if (!token.email) throw new Error('세션의 사용자 ID가 없습니다.')

      return {
        expires: session.expires,
        user: { email: token.email, name: token.name ?? null },
      }
    },
  },

  pages: {
    signIn: '/signin',
  },
})

export { handler as GET, handler as POST }

export const dynamic = 'force-dynamic'

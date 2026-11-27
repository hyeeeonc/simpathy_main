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
      },
      async authorize(credentials) {
        if (!credentials) return null
        try {
          const user = await signInUser(credentials.user_id, credentials.user_pw)
          return user && { ...user, id: user.email }
        } catch {
          throw new Error('로그인 처리 중 오류가 발생했습니다.')
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 3 * 24 * 60 * 60, // 30 days
  },

  callbacks: {
    async jwt({ token, user }) {
      return { ...token, ...user }
    },

    async session({ session, token }) {
      session.user = token as any
      return session
    },
  },

  pages: {
    signIn: '/signin',
  },
})

export { handler as GET, handler as POST }

export const dynamic = 'force-dynamic'

'use client'

import { createContext, useContext, useSyncExternalStore, useState, type FormEvent, type ReactNode } from 'react'
import { getCsrfToken } from 'next-auth/react'

// Keep credentials out of native GET submissions before hydration.
const ReviewLogin = createContext(false)

export function ReviewLoginProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <ReviewLogin.Provider value={enabled}>{children}</ReviewLogin.Provider>
}

const subscribe = () => () => {}
const browserReady = () => true
const serverReady = () => false

function getCallbackUrl() {
  const { origin, protocol, search } = window.location
  const callbackUrl = new URLSearchParams(search).get('callbackUrl')

  if (callbackUrl) {
    try {
      const target = new URL(callbackUrl, origin)
      if (
        target.origin === origin &&
        target.protocol === protocol &&
        !target.username &&
        !target.password &&
        target.pathname.replace(/\/+$/, '') !== '/signin'
      ) {
        return target.href
      }
    } catch {
      // Fall back to the home page for malformed URLs.
    }
  }

  return `${origin}/`
}

export default function SignInForm({ onSuccess }: { onSuccess?: () => void }) {
  const review = useContext(ReviewLogin)
  const ready = useSyncExternalStore(subscribe, browserReady, serverReady)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return

    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')

    try {
      const callbackUrl = onSuccess ? window.location.href : getCallbackUrl()
      const csrfToken = await getCsrfToken()
      if (!csrfToken) throw new Error('Login request could not be prepared')

      // Keep the editor mounted even if NextAuth fails before verifying credentials.
      const response = await fetch('/api/auth/callback/credentials', {
        method: 'POST',
        redirect: 'error',
        body: new URLSearchParams({
          csrfToken,
          user_id: String(form.get('username') ?? ''),
          user_pw: String(form.get('password') ?? ''),
          ...(review && { review_code: String(form.get('review_code') ?? '') }),
          callbackUrl,
          json: 'true',
        }),
      })
      const result = await response.json()
      if (!response.ok || typeof result.url !== 'string') throw new Error('Login failed')

      const destination = new URL(result.url, window.location.origin)
      const returnedToAuth = destination.pathname.startsWith('/api/auth/') ||
        destination.pathname === '/signin'

      if (returnedToAuth) {
        setError(
          destination.searchParams.get('error') === 'CredentialsSignin'
            ? (review ? '아이디, 비밀번호와 검수 코드를 확인해 주세요.' : '아이디나 비밀번호를 확인해주세요.')
            : '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.',
        )
        return
      }

      if (onSuccess) onSuccess()
      else window.location.replace(callbackUrl)
    } catch {
      setError('로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form method="post" className="flex flex-col pt-3 md:pt-8" onSubmit={handleSubmit}>
      <div className="flex flex-col pt-4">
        <div className="flex relative ">
          <span className=" inline-flex  items-center px-3 border-t bg-white border-l border-b  border-gray-300 text-gray-500 shadow-sm text-sm">
            <svg
              width="15"
              height="15"
              fill="currentColor"
              viewBox="0 0 1792 1792"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M1792 710v794q0 66-47 113t-113 47h-1472q-66 0-113-47t-47-113v-794q44 49 101 87 362 246 497 345 57 42 92.5 65.5t94.5 48 110 24.5h2q51 0 110-24.5t94.5-48 92.5-65.5q170-123 498-345 57-39 100-87zm0-294q0 79-49 151t-122 123q-376 261-468 325-10 7-42.5 30.5t-54 38-52 32.5-57.5 27-50 9h-2q-23 0-50-9t-57.5-27-52-32.5-54-38-42.5-30.5q-91-64-262-182.5t-205-142.5q-62-42-117-115.5t-55-136.5q0-78 41.5-130t118.5-52h1472q65 0 112.5 47t47.5 113z"></path>
            </svg>
          </span>
          <input
            disabled={!ready}
            name="username"
            autoComplete="username"
            aria-label="아이디"
            type="text"
            required
            autoFocus={true}
            className=" flex-1 appearance-none border border-gray-300 w-full py-2 px-4 bg-white text-gray-700 placeholder-gray-400 shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent"
            placeholder="ID"
          />
        </div>
      </div>
      <div className="flex flex-col pt-4">
        <div className="flex relative ">
          <span className=" inline-flex  items-center px-3 border-t bg-white border-l border-b  border-gray-300 text-gray-500 shadow-sm text-sm">
            <svg
              width="15"
              height="15"
              fill="currentColor"
              viewBox="0 0 1792 1792"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M1376 768q40 0 68 28t28 68v576q0 40-28 68t-68 28h-960q-40 0-68-28t-28-68v-576q0-40 28-68t68-28h32v-320q0-185 131.5-316.5t316.5-131.5 316.5 131.5 131.5 316.5q0 26-19 45t-45 19h-64q-26 0-45-19t-19-45q0-106-75-181t-181-75-181 75-75 181v320h736z"></path>
            </svg>
          </span>
          <input
            type="password"
            disabled={!ready}
            name="password"
            autoComplete="current-password"
            aria-label="비밀번호"
            required
            className=" flex-1 appearance-none border border-gray-300 w-full py-2 px-4 bg-white text-gray-700 placeholder-gray-400 shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent"
            placeholder="Password"
          />
        </div>
      </div>

      {review && (
        <label className="mt-4 flex flex-col gap-2">
          <span className="text-sm">팀 검수 코드</span>
          <input type="password" name="review_code" autoComplete="off" required disabled={!ready}
            placeholder="팀에 공유된 검수 코드" className="border border-gray-300 px-4 py-2" />
        </label>
      )}
      <div className="mb-12" />
      <button
        type="submit"
        disabled={!ready || pending}
        className="w-full px-4 py-2 text-base font-semibold text-center text-white transition duration-200 ease-in bg-black shadow-md hover:text-black hover:bg-white focus:outline-none focus:ring-2"
      >
        {!ready ? '로그인 준비 중…' : pending ? '로그인 중…' : '로그인'}
      </button>
      <noscript>로그인하려면 브라우저에서 자바스크립트를 켜 주세요.</noscript>
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
    </form>
  )
}

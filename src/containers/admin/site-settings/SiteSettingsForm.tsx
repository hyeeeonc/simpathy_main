'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import {
  noticeKeys, noticeLabels, noticeMaxLength, socialKeys, socialLabels, type SiteContent,
} from '@/services/siteSettingsDefaults'
import {
  imageDevices, imageLimit, landingImageSlots, landingImageSpecs,
  type LandingImageManifest, type LandingImageSlot,
} from '@/services/landingImageSpecs'

const buttonClass = 'rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50'
const fieldClass = 'w-full rounded border border-gray-300 px-3 py-2'

async function save(url: string, body: BodyInit, headers?: HeadersInit) {
  const response = await fetch(url, { method: 'PUT', body, headers })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.message ?? '저장 중 문제가 발생했습니다.')
  return result
}

function LandingImageForm({ slot, images }: { slot: LandingImageSlot; images: LandingImageManifest[LandingImageSlot] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const spec = landingImageSpecs[slot]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (imageDevices.some(device => {
      const file = data.get(device)
      return !(file instanceof File) || !file.size || file.size > imageLimit
    })) {
      setStatus('PC와 모바일 이미지를 각각 2MB 이하로 선택해 주세요.')
      return
    }

    setBusy(true)
    setStatus('')
    try {
      await save(`/api/admin/site-settings/images/${slot}`, data)
      form.reset()
      router.refresh()
      setStatus('PC와 모바일 이미지를 저장했습니다.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '저장 중 문제가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border p-4">
      <h3 className="font-semibold">{spec.label}</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {imageDevices.map(device => {
          const label = device === 'desktop' ? 'PC' : '모바일'
          return (
            <div key={device} className="min-w-0 space-y-2">
              <img src={images[device].src} alt={`${spec.label} ${label} 현재 이미지`} className="h-24 max-w-full object-contain" />
              <a href={images[device].download} download className="block text-sm underline">
                {label} 현재 이미지 다운로드
              </a>
              <label className="block text-sm">
                {label} 권장 크기 {spec[device].width} × {spec[device].height}px
                <input name={device} type="file" accept="image/jpeg,image/png" required className="block w-full" />
              </label>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className={buttonClass} disabled={busy}>{busy ? '저장 중' : '이미지 저장'}</button>
        <span role="status">{status}</span>
      </div>
    </form>
  )
}

function SiteContentForm({ initialContent }: { initialContent: SiteContent }) {
  const router = useRouter()
  const [content, setContent] = useState(initialContent)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    try {
      setContent(await save('/api/admin/site-settings', JSON.stringify(content), { 'Content-Type': 'application/json' }))
      router.refresh()
      setStatus('안내문과 하단 링크를 저장했습니다.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '저장 중 문제가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset disabled={busy} className="space-y-3">
        <legend className="text-xl font-bold">안내문</legend>
        {noticeKeys.map(key => (
          <label key={key} className="block">
            <span className="font-medium">{noticeLabels[key]}</span>
            <textarea
              className={fieldClass}
              value={content.notices[key]}
              rows={key === 'qna' ? 10 : 5}
              maxLength={noticeMaxLength}
              onChange={event => setContent({ ...content, notices: { ...content.notices, [key]: event.target.value } })}
            />
          </label>
        ))}
      </fieldset>
      <fieldset disabled={busy} className="space-y-3">
        <legend className="text-xl font-bold">하단 SNS 링크</legend>
        {socialKeys.map(key => (
          <div key={key} className="grid gap-2 rounded border p-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={content.social[key].enabled}
                onChange={event => setContent({
                  ...content,
                  social: { ...content.social, [key]: { ...content.social[key], enabled: event.target.checked } },
                })}
              />
              {socialLabels[key]} 표시
            </label>
            <label className="block text-sm">
              {socialLabels[key]} 주소
              <input
                type="url"
                className={fieldClass}
                maxLength={1000}
                required={content.social[key].enabled}
                value={content.social[key].url}
                onChange={event => setContent({
                  ...content,
                  social: { ...content.social, [key]: { ...content.social[key], url: event.target.value } },
                })}
              />
            </label>
          </div>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button className={buttonClass} disabled={busy}>{busy ? '저장 중' : '안내문과 SNS 링크 저장'}</button>
        <span role="status">{status}</span>
      </div>
    </form>
  )
}

function QnaTypesForm({ types }: { types: string[] }) {
  const router = useRouter()
  const [text, setText] = useState(types.join('\n'))
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    try {
      const names = text.split('\n').map(name => name.trim()).filter(Boolean)
      const saved: string[] = await save(
        '/api/admin/site-settings/qna-types',
        JSON.stringify(names),
        { 'Content-Type': 'application/json' },
      )
      setText(saved.join('\n'))
      router.refresh()
      setStatus('질문유형을 저장했습니다.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '저장 중 문제가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-xl font-bold">질문유형</h2>
      <label className="block">
        <span className="text-sm">한 줄에 하나씩, 새 질문에서 표시할 순서로 입력하세요. 기존 질문에는 저장 당시 유형이 표시됩니다.</span>
        <textarea
          aria-label="질문유형 목록"
          className={fieldClass}
          value={text}
          rows={5}
          disabled={busy}
          required
          onChange={event => setText(event.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button className={buttonClass} disabled={busy}>{busy ? '저장 중' : '질문유형 저장'}</button>
        <span role="status">{status}</span>
      </div>
    </form>
  )
}

export default function SiteSettingsForm({ content, images, qnaTypes }: { content: SiteContent; images: LandingImageManifest; qnaTypes: string[] }) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-xl font-bold">홈 이미지</h2>
        <p className="text-sm">PC와 모바일 이미지를 함께 저장합니다. JPG 또는 PNG 파일을 한 장당 2MB까지 올릴 수 있습니다.</p>
        {landingImageSlots.map(slot => <LandingImageForm key={slot} slot={slot} images={images[slot]} />)}
      </section>
      <SiteContentForm initialContent={content} />
      <QnaTypesForm types={qnaTypes} />
    </div>
  )
}

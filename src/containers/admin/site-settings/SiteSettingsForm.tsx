'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowUpIcon, ArrowUpTrayIcon, ComputerDesktopIcon,
  DevicePhoneMobileIcon, PlusIcon, TrashIcon,
} from '@heroicons/react/24/outline'
import {
  noticeKeys, noticeLabels, noticeMaxLength, socialKeys, socialLabels, type SiteContent,
} from '@/services/siteSettingsDefaults'
import {
  imageDevices, imageLimit, landingImageSlots, landingImageSpecs,
  type ImageDevice, type LandingImageManifest, type LandingImageSlot,
} from '@/services/landingImageSpecs'
import styles from './SiteSettingsLayout.module.css'
import { formField, settingsForm, SaveFooter, type SaveFeedback } from './SettingsControls'

const neutralButton = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#475569] transition hover:border-[#c9d6f3] hover:text-[#283e6b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6985b9] disabled:cursor-not-allowed disabled:opacity-35'

async function save<T>(url: string, body: BodyInit, headers?: HeadersInit): Promise<T> {
  const response = await fetch(url, { method: 'PUT', body, headers })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.message ?? '저장 중 문제가 발생했습니다.')
  return result
}

function saveError(error: unknown): SaveFeedback {
  return { message: error instanceof Error ? error.message : '저장 중 문제가 발생했습니다.', error: true }
}

function ImageDeviceField({ slot, device, image, selected, onChange }: {
  slot: LandingImageSlot
  device: ImageDevice
  image: { src: string; download: string }
  selected?: File
  onChange: (file?: File) => void
}) {
  const id = useId()
  const [preview, setPreview] = useState('')
  const spec = landingImageSpecs[slot][device]
  const label = device === 'desktop' ? 'PC' : '모바일'
  const Icon = device === 'desktop' ? ComputerDesktopIcon : DevicePhoneMobileIcon

  useEffect(() => {
    if (!selected) return
    const reader = new FileReader()
    reader.onload = () => setPreview(String(reader.result))
    reader.readAsDataURL(selected)
    return () => reader.abort()
  }, [selected])

  return (
    <div className={`${styles.deviceTile} min-w-0 rounded-xl border border-[#e2e8f0] bg-[#f8f9fc] p-2.5`}>
      <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#334155]">
        <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-[#536d9d]" />
        {label}
        <span className="ml-auto whitespace-nowrap text-xs font-medium tabular-nums text-[#64748b]">{spec.width} × {spec.height}px</span>
      </div>
      <div className={`${styles.imagePreview} relative flex h-28 items-center justify-center overflow-hidden rounded-lg bg-[#e9edf4]`}>
        <Image unoptimized width={spec.width} height={spec.height}
          src={(selected && preview) || image.src}
          alt={`${landingImageSpecs[slot].label} ${label} ${preview ? '선택한 이미지' : '현재 이미지'}`}
          loading="lazy"
          className="h-full w-full object-contain"
        />
        {selected && preview && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-[#17253f] px-2 py-1 text-xs text-white">저장 전</span>}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <div>
          <input
            id={id}
            name={device}
            type="file"
            accept="image/jpeg,image/png"
            aria-label={`${landingImageSpecs[slot].label} ${label} 이미지 파일`}
            onChange={event => {
              const file = event.target.files?.[0]
              setPreview('')
              if (file && file.size > imageLimit) {
                alert('이미지 한 장은 2MB 이하여야 합니다.')
                event.target.value = ''
                onChange(undefined)
              } else onChange(file)
            }}
            className="peer sr-only"
          />
          <label htmlFor={id} className={`${neutralButton} cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#6985b9] peer-disabled:pointer-events-none peer-disabled:opacity-50`}>
            <ArrowUpTrayIcon aria-hidden="true" className="h-3.5 w-3.5" />
            파일 선택
          </label>
        </div>
        <a href={image.download} download className={neutralButton} aria-label={`${landingImageSpecs[slot].label} ${label} 현재 이미지 다운로드`}>
          <ArrowDownTrayIcon aria-hidden="true" className="h-3.5 w-3.5" />
          다운로드
        </a>
      </div>
      {selected && <p className="mt-2 truncate text-xs text-[#475569]" title={selected.name}>{selected.name}</p>}
    </div>
  )
}

function LandingImageForm({ slot, images }: { slot: LandingImageSlot; images: LandingImageManifest[LandingImageSlot] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback>(null)
  const [files, setFiles] = useState<Partial<Record<ImageDevice, File>>>({})
  const spec = landingImageSpecs[slot]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (imageDevices.some(device => {
      const file = data.get(device)
      return !(file instanceof File) || !file.size || file.size > imageLimit
    })) {
      setFeedback({ message: 'PC와 모바일 이미지를 각각 2MB 이하로 선택해 주세요.', error: true })
      return
    }

    setBusy(true)
    setFeedback(null)
    try {
      await save<unknown>(`/api/admin/site-settings/images/${slot}`, data)
      form.reset()
      setFiles({})
      router.refresh()
      setFeedback({ message: 'PC와 모바일 이미지를 저장했습니다.' })
    } catch (error) {
      setFeedback(saveError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={settingsForm}>
      <h3 className={`${styles.panelInset} px-4 pt-4 text-base font-bold text-[#17253f]`}>{spec.label}</h3>
      <fieldset disabled={busy} className={`${styles.panelInset} ${styles.imageGrid} grid min-w-0 gap-2.5 px-4 py-3.5`}>
        {imageDevices.map(device => (
          <ImageDeviceField
            key={device}
            slot={slot}
            device={device}
            image={images[device]}
            selected={files[device]}
            onChange={file => setFiles(previous => ({ ...previous, [device]: file }))}
          />
        ))}
      </fieldset>
      <SaveFooter label="이미지 저장" busy={busy} feedback={feedback} />
    </form>
  )
}

export function LandingImagesPanel({ images }: { images: LandingImageManifest }) {
  return (
    <div className="grid gap-4">
      {landingImageSlots.map(slot => <LandingImageForm key={slot} slot={slot} images={images[slot]} />)}
    </div>
  )
}

export function SiteContentPanel({ initialContent }: { initialContent: SiteContent }) {
  const router = useRouter()
  const [content, setContent] = useState(initialContent)
  const [notice, setNotice] = useState<keyof SiteContent['notices']>('qna')
  const fields: (keyof SiteContent['notices'])[] = notice === 'branchMakeup'
    ? [notice, 'branchDetails'] : [notice]
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setFeedback(null)
    try {
      setContent(await save<SiteContent>('/api/admin/site-settings', JSON.stringify(content), { 'Content-Type': 'application/json' }))
      router.refresh()
      setFeedback({ message: '안내문과 SNS 링크를 저장했습니다.' })
    } catch (error) {
      setFeedback(saveError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={settingsForm}>
      <fieldset disabled={busy} className={`${styles.panelInset} grid min-w-0 gap-5 px-4 pb-5 pt-4`}>
        <div>
          <h3 className="mb-2.5 text-base font-bold text-[#17253f]">안내문</h3>
          <div className="flex flex-wrap gap-1.5" aria-label="편집할 안내문" role="group">
            {noticeKeys.filter(key => key !== 'branchDetails').map(key => (
              <button
                key={key}
                type="button"
                aria-pressed={notice === key}
                className={`${neutralButton} ${notice === key ? 'border-[#c9d6f3] bg-[#eaf0fc] text-[#283e6b]' : ''}`}
                onClick={() => setNotice(key)}
              >
                {noticeLabels[key]}
              </button>
            ))}
          </div>
          {fields.map(key => (
            <label key={key} className="mt-3 block text-sm">
              <span className={fields.length > 1 ? 'mb-1.5 block font-medium' : 'sr-only'}>
                {noticeLabels[key]}
                {key === 'branchMakeup' && ' · 신청서 작성 및 신청 내역에 표시'}
                {key === 'branchDetails' && ' · 신청서 작성 시에만 표시'}
              </span>
              <textarea
                className={`${formField} resize-y`}
                value={content.notices[key]}
                rows={8}
                maxLength={noticeMaxLength}
                onChange={event => setContent({ ...content, notices: { ...content.notices, [key]: event.target.value } })}
              />
            </label>
          ))}
        </div>
        <div className="border-t border-[#f1f5f9] pt-4">
          <h3 className="mb-2.5 text-base font-bold text-[#17253f]">하단 SNS 링크</h3>
          <div className={`${styles.socialGrid} grid min-w-0 gap-2.5`}>
            {socialKeys.map(key => (
              <div key={key} className="grid min-w-0 gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8f9fc] p-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <strong className="text-sm text-[#1e293b]">{socialLabels[key]}</strong>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#475569]">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={`${socialLabels[key]} 표시`}
                      className="peer sr-only"
                      checked={content.social[key].enabled}
                      onChange={event => setContent({
                        ...content,
                        social: { ...content.social, [key]: { ...content.social[key], enabled: event.target.checked } },
                      })}
                    />
                    <span aria-hidden="true" className="relative h-5 w-9 rounded-full bg-[#cbd5e1] transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:bg-[#3e5991] peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-[#6985b9] peer-focus-visible:ring-offset-2" />
                    표시
                  </label>
                </div>
                <label className="block min-w-0">
                  <span className="sr-only">{socialLabels[key]} 주소</span>
                  <input
                    type="url"
                    className={formField}
                    placeholder="https://"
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
          </div>
        </div>
      </fieldset>
      <SaveFooter label="안내문·SNS 저장" busy={busy} feedback={feedback} />
    </form>
  )
}

export function QnaTypesPanel({ types }: { types: string[] }) {
  const router = useRouter()
  const nextId = useRef(types.length)
  const [items, setItems] = useState(() => types.map((name, id) => ({ id, name })))
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback>(null)

  function move(index: number, offset: number) {
    const reordered = [...items]
    const neighbor = index + offset
    const target = reordered[index]
    reordered[index] = reordered[neighbor]
    reordered[neighbor] = target
    setItems(reordered)
  }

  function add() {
    const id = nextId.current++
    setItems(previous => [...previous, { id, name: '' }])
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setFeedback(null)
    try {
      const names = items.map(item => item.name.trim())
      const saved = await save<string[]>('/api/admin/site-settings/qna-types', JSON.stringify(names), { 'Content-Type': 'application/json' })
      setItems(items.map((item, index) => ({ ...item, name: saved[index] })))
      router.refresh()
      setFeedback({ message: '질문유형을 저장했습니다.' })
    } catch (error) {
      setFeedback(saveError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={settingsForm}>
      <fieldset disabled={busy} className={`${styles.panelInset} min-w-0 space-y-3 px-4 pb-4 pt-4`}>
        <ul className="grid gap-2">
          {items.map((item, index) => (
            <li key={item.id} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8f9fc] p-2">
              <input
                type="text"
                className={formField}
                aria-label={`${index + 1}번째 질문유형`}
                maxLength={50}
                required
                placeholder="유형 이름"
                value={item.name}
                onChange={event => setItems(items.map(row => row.id === item.id ? { ...row, name: event.target.value } : row))}
              />
              <div className="flex shrink-0 gap-1">
                <button className={neutralButton} type="button" disabled={index === 0} aria-label={`${item.name || index + 1} 위로`} onClick={() => move(index, -1)}>
                  <ArrowUpIcon aria-hidden="true" className="h-4 w-4" />
                </button>
                <button className={neutralButton} type="button" disabled={index === items.length - 1} aria-label={`${item.name || index + 1} 아래로`} onClick={() => move(index, 1)}>
                  <ArrowDownIcon aria-hidden="true" className="h-4 w-4" />
                </button>
                <button className={neutralButton} type="button" disabled={items.length === 1} aria-label={`${item.name || index + 1} 삭제`} onClick={() => setItems(items.filter(row => row.id !== item.id))}>
                  <TrashIcon aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className={neutralButton} disabled={items.length >= 30} onClick={add}>
          <PlusIcon aria-hidden="true" className="h-4 w-4" />
          유형 추가
        </button>
      </fieldset>
      <SaveFooter label="질문유형 저장" busy={busy} feedback={feedback} />
    </form>
  )
}

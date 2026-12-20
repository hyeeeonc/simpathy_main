'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useState, type KeyboardEvent } from 'react'
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  DocumentTextIcon,
  PhotoIcon,
  QuestionMarkCircleIcon,
  WindowIcon,
} from '@heroicons/react/24/outline'
import type { LandingImageManifest } from '@/services/landingImageSpecs'
import type { SiteContent } from '@/services/siteSettingsDefaults'
import { LandingImagesPanel, SiteContentPanel, QnaTypesPanel } from './SiteSettingsForm'
import type { PopupNotice } from '@/containers/editor/ModalEditor'

const ModalEditor = dynamic(() => import('@/containers/editor/ModalEditor'), {
  ssr: false,
  loading: () => <div role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">팝업 편집기를 불러오는 중…</div>,
})

const sections = [
  { id: 'images', title: '홈 이미지', description: '배너, 시간표, 교재 안내는 PC·모바일 JPG 또는 PNG를 함께 저장합니다. 이미지 한 장당 최대 2MB입니다.', Icon: PhotoIcon },
  { id: 'popup', title: '팝업 공지', description: '로그인한 사용자가 홈을 열면 만료 시간까지 공지가 표시됩니다.', Icon: WindowIcon },
  { id: 'content', title: '안내문·SNS', description: '게시판과 로그인 화면의 안내문, 푸터의 채널 링크를 관리합니다.', Icon: DocumentTextIcon },
  { id: 'questions', title: '질문유형', description: '새 질문에서 선택할 유형과 순서를 설정합니다. 기존 질문에는 저장 당시 유형이 표시됩니다.', Icon: QuestionMarkCircleIcon },
] as const

type Section = typeof sections[number]['id']

export default function SiteSettingsWorkspace({
  content, images, qnaTypes, popup, section,
}: {
  content: SiteContent
  images: LandingImageManifest
  qnaTypes: string[]
  popup: PopupNotice | null
  section?: string | string[]
}) {
  const initial = sections.find(item => item.id === section)?.id ?? 'images'
  const [active, setActive] = useState<Section>(initial)
  const [openedPopup, setOpenedPopup] = useState(initial === 'popup')

  function select(id: Section) {
    setActive(id)
    if (id === 'popup') setOpenedPopup(true)
    const url = new URL(window.location.href)
    url.searchParams.set('section', id)
    window.history.replaceState(window.history.state, '', url)
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = sections.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = index === last ? 0 : index + 1
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = index === 0 ? last : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      default:
        return
    }
    event.preventDefault()
    const { id } = sections[next]
    select(id)
    document.getElementById(`settings-tab-${id}`)?.focus()
  }

  return (
    <main className="-mx-2 my-7 rounded-[26px] border border-[#e4e9f2] bg-[#f5f7fb] px-3 pb-4 text-slate-900 min-[640px]:my-10 min-[640px]:p-5 min-[960px]:p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-gradient-to-br from-white to-[#e9eef9] px-4 py-5 ring-1 ring-[#e6ebf5] min-[640px]:mb-5 min-[640px]:px-6 min-[640px]:py-6">
        <div>
          <Link href="/mypage" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#283e6b] hover:underline">
            <ArrowLeftIcon aria-hidden="true" className="h-4 w-4" />
            마이페이지
          </Link>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#17253f] min-[640px]:text-4xl">사이트 설정</h1>
        </div>
        <Link href="/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#dce3f1] bg-white/80 px-3 py-2 text-sm font-medium text-[#283e6b] transition hover:bg-white">
          홈 열기
          <ArrowTopRightOnSquareIcon aria-hidden="true" className="h-4 w-4" />
        </Link>
      </header>

      <div className="grid min-w-0 gap-4 min-[960px]:grid-cols-[188px_minmax(0,1fr)] min-[960px]:gap-5">
        <div
          role="tablist"
          aria-label="사이트 설정 항목"
          className="flex min-w-0 gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm min-[960px]:sticky min-[960px]:top-5 min-[960px]:grid min-[960px]:self-start"
        >
          {sections.map(({ id, title, Icon }, index) => {
            const selected = active === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`settings-tab-${id}`}
                aria-controls={`settings-panel-${id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(id)}
                onKeyDown={event => navigateTabs(event, index)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6985b9] min-[640px]:px-3 min-[960px]:w-full ${selected ? 'bg-[#eaf0fc] text-[#283e6b]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                {title}
              </button>
            )
          })}
        </div>

        <div className="min-w-0">
          {sections.map(({ id, title, description }) => (
            <section
              key={id}
              role="tabpanel"
              id={`settings-panel-${id}`}
              aria-labelledby={`settings-tab-${id}`}
              hidden={active !== id}
            >
              <div className="mb-4 px-1 py-0.5">
                <h2 className="text-xl font-bold tracking-tight text-[#17253f] min-[640px]:text-2xl">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
              </div>
              {id === 'images' && <LandingImagesPanel images={images} />}
              {id === 'popup' && openedPopup && <ModalEditor modal={popup} />}
              {id === 'content' && <SiteContentPanel initialContent={content} />}
              {id === 'questions' && <QnaTypesPanel types={qnaTypes} />}
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}

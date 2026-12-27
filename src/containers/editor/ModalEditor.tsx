'use client'

import QuillNoSSRWrapper from './WysiwygEditor'
import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import styled from 'styled-components'
import { formatSeoulDate } from '@/utils/date'
import { ClockIcon } from '@heroicons/react/24/outline'
import styles from '@/containers/admin/site-settings/SiteSettingsLayout.module.css'
import { formField, settingsForm, SaveFooter, type SaveFeedback } from '@/containers/admin/site-settings/SettingsControls'

export type PopupNotice = {
  modal_contents: string
  modal_endtime: string
}


const StyledEditor = styled.div`
  min-width: 0;

  .ql-toolbar.ql-snow {
    border: 0;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 12px;
    background: #f8fafc;
  }

  .ql-container.ql-snow {
    border: 0;
    font-family: inherit;
    font-size: 14px;
  }

  .ql-editor {
    min-height: 240px;
    padding: 16px;
    overflow-wrap: anywhere;
  }

  .ql-editor.ql-blank::before {
    left: 16px;
    right: 16px;
    font-style: normal;
    color: #64748b;
  }

  .ql-editor iframe {
    width: 100%;
    aspect-ratio: 16 / 9;
  }
`

function toSeoulInput(value: string) {
  return formatSeoulDate(value, true).replaceAll('.', '-').replace(' ', 'T')
}

const ModalEditor = ({ modal }: { modal: PopupNotice | null }) => {
  const router = useRouter()
  const [contents, setContents] = useState(modal?.modal_contents ?? '')
  const [modalEndTime, setModalEndTime] = useState(modal ? toSeoulInput(modal.modal_endtime) : '')
  const [published, setPublished] = useState(modal)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback>(null)
  const [now, setNow] = useState(() => Date.now())
  const expires = published ? new Date(published.modal_endtime).getTime() : 0
  useEffect(() => {
    if (expires <= now) return
    const timer = setTimeout(() => setNow(Date.now()), Math.min(Math.max(0, expires - Date.now()), 86400000))
    return () => clearTimeout(timer)
  }, [expires, now])
  const isLive = expires > now

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contents.trim() || contents.trim() === '<p><br></p>') {
      setFeedback({ message: '공지 내용을 입력해 주세요.', error: true })
      return
    }
    const expiration = new Date(`${modalEndTime}:00+09:00`)
    if (Number.isNaN(expiration.getTime())) {
      setFeedback({ message: '만료 시간을 입력해 주세요.', error: true })
      return
    }

    setBusy(true)
    setFeedback(null)
    try {
      const response = await fetch('/api/modal/updateModal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modal_contents: contents,
          modal_endtime: expiration.toISOString(),
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.message ?? '팝업 공지를 저장하지 못했습니다.')
      setPublished(result)
      router.refresh()
      setFeedback({ message: '팝업 공지를 저장했습니다.' })
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : '팝업 공지를 저장하지 못했습니다.', error: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={settingsForm}>
      <fieldset disabled={busy} className={`${styles.panelInset} grid min-w-0 gap-5 px-4 py-5`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isLive ? 'bg-[#ecfdf5] text-[#065f46]' : 'bg-[#f1f5f9] text-[#475569]'}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-[#10b981]' : 'bg-[#94a3b8]'}`} />
            {isLive ? '홈에 표시 중' : published ? '게시 종료' : '등록된 공지 없음'}
          </span>
          {published && <span className="text-sm text-[#64748b]">만료 {formatSeoulDate(published.modal_endtime, true)}</span>}
        </div>

        <label className="grid max-w-sm gap-1.5 text-sm font-semibold text-[#334155]" htmlFor="modalEndTime">
          <span className="flex items-center gap-1.5">
            <ClockIcon aria-hidden="true" className="h-4 w-4 text-[#64748b]" />
            만료 시간 <span className="font-normal text-[#64748b]">(한국 시간)</span>
          </span>
          <input
            id="modalEndTime"
            className={formField}
            type="datetime-local"
            value={modalEndTime}
            onChange={event => setModalEndTime(event.target.value)}
            required
          />
        </label>

        <div className="min-w-0">
          <p id="popup-content-label" className="mb-1.5 text-sm font-semibold text-[#334155]">공지 내용</p>
          <StyledEditor className="rounded-xl border border-[#e2e8f0]" role="group" aria-labelledby="popup-content-label">
            <QuillNoSSRWrapper
              scope="modal"
              value={contents}
              onChange={setContents}
              readOnly={busy}
              theme="snow"
              placeholder="홈에서 보여 줄 공지를 입력하세요."
            />
          </StyledEditor>
        </div>
      </fieldset>
      <SaveFooter label="팝업 공지 저장" busy={busy} feedback={feedback} />
    </form>
  )
}

export default ModalEditor

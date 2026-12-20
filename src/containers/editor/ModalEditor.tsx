'use client'

import QuillNoSSRWrapper from './WysiwygEditor'
import ReactQuill, { Quill } from 'react-quill'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import styled from 'styled-components'
import { ImageResize } from 'quill-image-resize-module-ts'
import AWS from 'aws-sdk'
import { formatSeoulDate } from '@/utils/date'
import { ClockIcon } from '@heroicons/react/24/outline'
import styles from '@/containers/admin/site-settings/SiteSettingsLayout.module.css'
import { formField, SaveFooter, type SaveFeedback } from '@/containers/admin/site-settings/SettingsControls'

export type PopupNotice = {
  modal_contents: string
  modal_endtime: string
}

Quill.register('modules/ImageResize', ImageResize)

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
  const quillInstance = useRef<ReactQuill>(null)
  const [contents, setContents] = useState(modal?.modal_contents ?? '')
  const [modalEndTime, setModalEndTime] = useState(modal ? toSeoulInput(modal.modal_endtime) : '')
  const [published, setPublished] = useState(modal)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback>(null)
  const isLive = published !== null && new Date(published.modal_endtime).getTime() >= Date.now()

  const imageHandler = async () => {
    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.click()
    input.addEventListener('change', async () => {
      //이미지를 담아 전송할 file을 만든다
      const file = input.files?.[0]
      try {
        //업로드할 파일의 이름으로 Date 사용
        const name = Date.now()
        //생성한 s3 관련 설정들
        AWS.config.update({
          region: process.env.NEXT_PUBLIC_AWS_REGION,
          accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY,
        })
        //앞서 생성한 file을 담아 s3에 업로드하는 객체를 만든다
        const upload = new AWS.S3.ManagedUpload({
          params: {
            ACL: 'public-read',
            Bucket: `${process.env.NEXT_PUBLIC_AWS_BUCKET_NAME}`,
            Key: `upload/${name}`,
            Body: file,
          },
        })
        //이미지 업로드 후
        //곧바로 업로드 된 이미지 url을 가져오기
        const IMG_URL = await upload.promise().then(res => res.Location)
        //useRef를 사용해 에디터에 접근한 후
        //에디터의 현재 커서 위치에 이미지 삽입
        const editor = quillInstance?.current?.getEditor()
        if (!editor) return
        const range = editor.getSelection()
        if (!range) return
        // 가져온 위치에 이미지를 삽입한다
        editor.insertEmbed(range.index, 'image', IMG_URL)
      } catch (error) {
        console.log(error)
      }
    })
  }

  const modules = useMemo(() => {
    return {
      toolbar: {
        container: [
          [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
          ['bold', 'underline', 'strike'], // toggled buttons
          [{ align: [] }],
          [{ color: [] }, { background: [] }], // dropdown with defaults from theme

          ['blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }],

          ['link', 'image', 'video'],
        ],
        handlers: {
          image: imageHandler,
        },
      },
      ImageResize: {
        parchment: Quill.import('parchment'),
        modules: ['Resize', 'DisplaySize'],
      },
      history: {
        delay: 1000,
        maxStack: 500,
        userOnly: true,
      },
    }
  }, [])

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
    <form onSubmit={handleSubmit} className="rounded-2xl border border-[#e4e9f2] bg-white shadow-sm">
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
              forwardedRef={quillInstance}
              value={contents}
              onChange={setContents}
              modules={modules}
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

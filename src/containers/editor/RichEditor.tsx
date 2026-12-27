'use client'

import { useMemo, useRef } from 'react'
import ReactQuill, { Quill } from 'react-quill-new'
import QuillResize from 'quill-resize-module'

Quill.register('modules/resize', QuillResize, true)

export default function RichEditor({ scope, ...props }: ReactQuill.ReactQuillProps & { scope: string }) {
  const ref = useRef<ReactQuill>(null)
  const modules = useMemo(() => {
    async function insert(files: File[], index: number) {
      const editor = ref.current?.getEditor()
      if (!editor || !files.length) return
      if (!scope || scope === '0') return alert('먼저 게시판을 선택해 주세요.')
      for (const file of files) {
        const body = new FormData()
        body.append('image', file)
        try {
          const response = await fetch('/api/editor/images?scope=' + encodeURIComponent(scope), { method: 'POST', body })
          if (response.status === 401) return alert('로그인 후 다시 시도해 주세요.')
          if (!response.ok) throw new Error()
          const { url } = await response.json()
          if (ref.current?.getEditor() !== editor) return
          editor.insertEmbed(index++, 'image', url, 'user')
          editor.setSelection(index, 0)
        } catch {
          return alert('이미지를 올리지 못했습니다. 권한과 파일 형식 및 용량을 확인해 주세요. (JPG, PNG, GIF, WebP, 5MB 이하)')
        }
      }
    }
    return {
      toolbar: {
        container: [
          [{ size: ['small', false, 'large', 'huge'] }], ['bold', 'underline', 'strike'],
          [{ align: [] }], [{ color: [] }, { background: [] }], ['blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }], ['link', 'image', 'video'],
        ],
        handlers: {
          image() {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'image/jpeg,image/png,image/gif,image/webp'
            const index = ref.current?.getEditor().getSelection(true)?.index ?? 0
            input.onchange = () => void insert(Array.from(input.files ?? []), index)
            input.click()
          },
        },
      },
      uploader: {
        mimetypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        handler: (range: { index: number }, files: File[]) => void insert(files, range.index),
      },
      resize: { modules: ['Resize', 'DisplaySize'] },
      history: { delay: 1000, maxStack: 500, userOnly: true },
    }
  }, [scope])
  return <ReactQuill {...props} ref={ref} modules={modules} />
}

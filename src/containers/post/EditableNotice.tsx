import type { ReactNode } from 'react'

export default function EditableNotice({ text, children }: { text: string; children?: ReactNode }) {
  if (!text && !children) return null
  const firstLine = text.indexOf('\n')
  const heading = firstLine === -1 ? text : text.slice(0, firstLine)
  const body = firstLine === -1 ? '' : text.slice(firstLine)

  return (
    <div className="my-2.5 w-full whitespace-pre-line border border-[#ebecef] bg-[#f9f9fa] p-[15px] text-sm leading-6 text-[#323232]">
      {heading && <strong>{heading}</strong>}
      {body}
      {children}
    </div>
  )
}

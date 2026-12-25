export default function EditableNotice({ text }: { text: string }) {
  if (!text) return null
  const firstLine = text.indexOf('\n')
  const heading = firstLine === -1 ? text : text.slice(0, firstLine)
  const body = firstLine === -1 ? '' : text.slice(firstLine)

  return (
    <div className="my-2.5 w-full whitespace-pre-line border border-[#ebecef] bg-[#f9f9fa] p-[15px] text-sm leading-6 text-[#323232]">
      <strong>{heading}</strong>
      {body}
    </div>
  )
}

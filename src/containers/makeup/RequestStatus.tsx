export default function RequestStatus({ confirmed }: { confirmed: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-md px-2.5 py-1 text-xs font-semibold ${confirmed ? 'bg-teal-50 text-teal-800' : 'bg-amber-50 text-amber-900'}`}>
      {confirmed ? '확인 완료' : '확인 대기'}
    </span>
  )
}

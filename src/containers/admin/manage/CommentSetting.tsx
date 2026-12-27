import { ContentBoxCellContentWrapper, ContentBoxCellContentTitle } from '@/components/ContentBox'

export default function CommentSetting({ enabled, onChange }: {
  enabled: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <ContentBoxCellContentWrapper>
      <ContentBoxCellContentTitle>댓글</ContentBoxCellContentTitle>
      <button type="button" role="switch" aria-label="댓글 사용" aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className="inline-flex items-center gap-2 text-sm font-medium">
        <span className={`relative h-6 w-11 rounded-full ${enabled ? 'bg-[#144a70]' : 'bg-gray-400'}`}>
          <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${enabled ? 'translate-x-5' : ''}`} />
        </span>
        {enabled ? '사용' : '사용 안 함'}
      </button>
    </ContentBoxCellContentWrapper>
  )
}

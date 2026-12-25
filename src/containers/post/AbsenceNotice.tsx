import type { SiteContent } from '@/services/siteSettingsDefaults'
import EditableNotice from './EditableNotice'

export default function AbsenceNotice({ notices, video, showDetails = false }: {
  notices: SiteContent['notices']
  video: boolean
  showDetails?: boolean
}) {
  if (video) return <EditableNotice text={notices.reviewVideo} />

  return (
    <EditableNotice text={notices.branchMakeup}>
      {showDetails && notices.branchDetails && (
        <div className={notices.branchMakeup ? 'mt-6' : ''}>
          {notices.branchDetails.split('\n').map((line, index) => (
            <div key={index} className="min-h-[24px]">
              {line.startsWith('•') ? <strong>{line}</strong> : line}
            </div>
          ))}
        </div>
      )}
    </EditableNotice>
  )
}

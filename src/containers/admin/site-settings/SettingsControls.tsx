import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline'

export const primaryButton = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#283e6b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d2e51] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#415b91] disabled:cursor-not-allowed disabled:opacity-50'

export const formField = 'block w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400 focus:border-[#7892c7] focus:outline-none focus:ring-2 focus:ring-[#e0e8f9] disabled:bg-slate-50'

export type SaveFeedback = { message: string; error?: boolean } | null

export function SaveFooter({
  label, busy, feedback,
}: {
  label: string
  busy: boolean
  feedback: SaveFeedback
}) {
  const Icon = feedback?.error ? ExclamationCircleIcon : CheckCircleIcon

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-100 px-4 py-3.5 min-[640px]:justify-end min-[640px]:px-6">
      <div
        className={`flex min-w-0 flex-1 items-start gap-1.5 text-sm ${feedback?.error ? 'text-red-700' : 'text-emerald-700'}`}
        role="status"
        aria-live="polite"
      >
        {feedback && <><Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />{feedback.message}</>}
      </div>
      <button type="submit" className={primaryButton} disabled={busy}>{busy ? '저장 중…' : label}</button>
    </div>
  )
}

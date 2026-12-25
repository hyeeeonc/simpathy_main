import type { ReactNode } from 'react'

export default function AdminPageLayout({ title, children, actions }: {
  title: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="w-full mt-20">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-sky-800 text-3xl font-bold">{title}</h1>
        {actions}
      </header>
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'

export default function BoardPageLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full mt-20">
      <h1 className="text-sky-800 text-3xl font-bold mb-[100px]">{title}</h1>
      {children}
    </div>
  )
}

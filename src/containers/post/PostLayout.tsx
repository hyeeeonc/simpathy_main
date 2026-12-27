import { safeHtml } from '@/services/richText'
import type { ReactNode } from 'react'
import { formatSeoulDate } from '@/utils/date'
import Breadcrumb from './Breadcrumb'
import FileList from './FileList'

type PostLayoutProps = {
  boardName: string
  boardHref: string
  title: string
  author: ReactNode
  date: Date
  files: { file_name: string; file_id: number }[]
  contents: string
  status?: ReactNode
  notice?: ReactNode
  children?: ReactNode
}

export default function PostLayout({
  boardName, boardHref, title, author, date, files, contents, status, notice, children,
}: PostLayoutProps) {
  return (
    <article className="w-full rounded-[5px] md:border-solid md:border md:border-gray-300 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Breadcrumb href={boardHref} board_name={boardName} />
        {status}
      </div>
      <header className="w-full my-[20px] border-solid border-b border-b-gray-300">
        <h1 className="text-sky-800 text-3xl font-bold mb-[40px] break-words">{title}</h1>
        <div className="flex justify-end">
          <div className="text-sky-800 text-sm mb-[10px] text-right">
            {author}
            <p className="text-gray-500">{formatSeoulDate(date, true)}</p>
          </div>
        </div>
      </header>
      <FileList files={files} />
      {notice}
      <div className="border-solid border-b border-b-gray-300 py-[20px] view ql-editor"
        dangerouslySetInnerHTML={{ __html: safeHtml(contents) }} />
      {children}
    </article>
  )
}

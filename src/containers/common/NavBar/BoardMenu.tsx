'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Board, Category } from '@/types/board'

type BoardMenu = {
  boards: Board[]
  categories: Category[]
  refreshBoards: () => Promise<void>
  refreshCategories: () => Promise<void>
}

const BoardMenuContext = createContext<BoardMenu | null>(null)

export function useBoardMenu() {
  const menu = useContext(BoardMenuContext)
  if (!menu) throw new Error('BoardMenuProvider가 필요합니다.')
  return menu
}

// 관리 화면에서 저장 후 다시 읽은 목록을 열려 있는 메뉴에도 반영한다.
export function BoardMenuProvider({ children }: { children: ReactNode }) {
  const [boards, setBoards] = useState<Board[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const refreshBoards = useCallback(() => fetch('/api/board/getBoard', { cache: 'no-store' })
    .then(async res => { if (res.ok) setBoards(await res.json()) }), [])

  const refreshCategories = useCallback(() => fetch('/api/board/getCategory', { cache: 'no-store' })
    .then(async res => { if (res.ok) setCategories(await res.json()) }), [])

  useEffect(() => {
    void Promise.all([refreshCategories(), refreshBoards()]).catch(() => console.error('메뉴를 불러오지 못했습니다.'))
  }, [refreshCategories, refreshBoards])

  return (
    <BoardMenuContext.Provider value={{ boards, categories, refreshBoards, refreshCategories }}>
      {children}
    </BoardMenuContext.Provider>
  )
}

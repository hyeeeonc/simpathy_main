'use client'

import { BoardTableAnsweredIndicator } from '@/containers/board/StatusBoardTable'

export default function RequestStatus({ confirmed }: { confirmed: boolean }) {
  return (
    <BoardTableAnsweredIndicator style={{ backgroundColor: confirmed ? 'rgb(2 132 199)' : '#999' }}>
      {confirmed ? '확인 완료' : '확인 대기'}
    </BoardTableAnsweredIndicator>
  )
}

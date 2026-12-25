'use client'

import styled from 'styled-components'
import { Button } from '@material-tailwind/react'
import Link from 'next/link'

const BoardWriteButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
`

const BoardWriteButton = ({ board_id, label = '글쓰기' }: { board_id: number; label?: string }) => {
  return (
    <BoardWriteButtonContainer>
      <Link href={`/editor?board_id=${board_id}`}>
        <Button variant="outlined">{label}</Button>
      </Link>
    </BoardWriteButtonContainer>
  )
}

export default BoardWriteButton

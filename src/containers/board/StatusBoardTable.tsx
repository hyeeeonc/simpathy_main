'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import styled from 'styled-components'

const BoardTableContainer = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  table-layout: fixed;
`

export const BoardSearchContainer = styled.div`
  width: 100%;
  gap: 20px;
  margin-bottom: 10px;
  display: flex;

  @media (max-width: 920px) {
    flex-direction: column;
  }
`

const BoardTableHeader = styled.thead`
  border-top: 2px solid lightgray;
  height: 40px;
  line-height: 40px;
`

const BoardTableHead = styled.th`
  border-bottom: 1px solid lightgray;
  text-align: center;
`

const BoardTableCell = styled.td`
  padding: 10px;
  border-bottom: 1px solid #ddd;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`

const BoardTableWriter = styled.td`
  padding: 10px;
  border-bottom: 1px solid #ddd;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`

const BoardTableCellTitle = styled.td`
  padding: 10px;
  border-bottom: 1px solid #ddd;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;

  a {
    cursor: pointer;
    &:hover {
      font-weight: bold;
    }
  }
`

const BoardTableMobileContainer = styled.div`
  width: 100%;
  margin-bottom: 20px;
`

const BoardTableMobileItemContainer = styled.div`
  width: 100%;
  height: 80px;

  border-bottom: 1px solid #ddd;

  padding: 11px 12px 11px 0;
`

const BoardTableMobileItemTitle = styled.div`
  display: flex;
  align-items: center;

  width: 100%;
  font-size: 16px;
  line-height: 19px;
  font-weight: 400;

  a {
    cursor: pointer;
    &:hover {
      font-weight: bold;
    }
  }
`

const BoardTableMobileDoublelineTitle = styled.div`
  text-overflow: ellipsis;
  overflow: hidden;
  word-break: break-word;

  display: -webkit-box;
  -webkit-line-clamp: 2; // 원하는 라인수
  -webkit-box-orient: vertical;
`

const BoardTableMobileItemSubContainer = styled.div`
  display: flex;
  color: #999;

  font-size: 12px;
  line-height: 1.8;
`

const BoardTableMobileWriter = styled.div`
  margin-right: 10px;
`

export const BoardTableAnsweredIndicator = styled.span`
  display: block;
  white-space: nowrap;
  padding: 2px 5px;

  font-size: 12px;
  color: white;

  border-radius: 5px;

  margin-right: 5px;

  @media (max-width: 767px) {
    display: inline;
  }
`

const BoardTableMobileDate = styled.div``

type StatusRow = {
  id: number
  href: string
  status: ReactNode
  prefix: string
  title: string
  replyCount?: number
  author: string
  authorLink?: ReactNode
  date: string
}

function RowTitle({ row }: { row: StatusRow }) {
  return (
    <>
      <strong>{row.prefix}</strong>{row.title}
      {!!row.replyCount && <span style={{ color: 'red' }}>&nbsp;[{row.replyCount}]</span>}
    </>
  )
}

export default function StatusBoardTable({ rows }: { rows: StatusRow[] }) {
  return (
    <>
      <BoardTableContainer className="hidden mob:table">
        <BoardTableHeader>
          <tr>
            <BoardTableHead style={{ width: '11%' }}>상태</BoardTableHead>
            <BoardTableHead style={{ width: '60%' }}>제목</BoardTableHead>
            <BoardTableHead>작성자</BoardTableHead>
            <BoardTableHead>게시일</BoardTableHead>
          </tr>
        </BoardTableHeader>
        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              <BoardTableCell>{row.status}</BoardTableCell>
              <BoardTableCellTitle>
                <Link href={row.href}><RowTitle row={row} /></Link>
              </BoardTableCellTitle>
              <BoardTableWriter>{row.authorLink ?? row.author}</BoardTableWriter>
              <BoardTableCell>{row.date}</BoardTableCell>
            </tr>
          ))}
        </tbody>
      </BoardTableContainer>
      <BoardTableMobileContainer className="mob:hidden">
        {rows.map(row => (
          <Link key={row.id} href={row.href}>
            <BoardTableMobileItemContainer>
              <BoardTableMobileItemTitle>
                <BoardTableMobileDoublelineTitle>
                  {row.status}<RowTitle row={row} />
                </BoardTableMobileDoublelineTitle>
              </BoardTableMobileItemTitle>
              <BoardTableMobileItemSubContainer>
                <BoardTableMobileWriter>{row.author}</BoardTableMobileWriter>
                <BoardTableMobileDate>{row.date}</BoardTableMobileDate>
              </BoardTableMobileItemSubContainer>
            </BoardTableMobileItemContainer>
          </Link>
        ))}
      </BoardTableMobileContainer>
    </>
  )
}

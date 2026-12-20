'use client'

import styled from 'styled-components'
import Link from 'next/link'
import {
  ContentBoxCellContainer,
  ContentBoxCellContentContainer,
  ContentBoxCellTitle,
  ContentBoxCellContentWrapper,
  ContentBoxCellContentTitle,
  ContentBoxClickableContentWrapper,
} from '@/components/ContentBox'

const MyPageAdmin = ({ isOperator }: { isOperator: boolean }) => {
  return (
    <ContentBoxCellContainer>
      <ContentBoxCellTitle>관리자 페이지</ContentBoxCellTitle>
      <ContentBoxCellContentContainer>
        {isOperator && (
          <>
            <Link href="/admin/site-settings">
              <ContentBoxClickableContentWrapper>
                <ContentBoxCellContentTitle>사이트 설정</ContentBoxCellContentTitle>
              </ContentBoxClickableContentWrapper>
            </Link>
            <Link href="/admin/grade">
              <ContentBoxClickableContentWrapper>
                <ContentBoxCellContentTitle>회원 등급 관리</ContentBoxCellContentTitle>
              </ContentBoxClickableContentWrapper>
            </Link>
          </>
        )}
        <Link href="/admin/manage">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>게시판 관리</ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/user">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>회원 관리</ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/attend">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>출석 관리</ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/branch">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>지점 관리</ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/modal">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>
              팝업 공지 관리
            </ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/qna">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>
              질문게시판 아카이브
            </ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        <Link href="/admin/notice">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>
              공지사항 아카이브
            </ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link>

        {/* <ContentBoxClickableContentWrapper>
          <ContentBoxCellContentTitle>출석 관리</ContentBoxCellContentTitle>
        </ContentBoxClickableContentWrapper> */}

        {/* <Link href="/admin/consulting">
          <ContentBoxClickableContentWrapper>
            <ContentBoxCellContentTitle>상담 관리</ContentBoxCellContentTitle>
          </ContentBoxClickableContentWrapper>
        </Link> */}
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

export default MyPageAdmin

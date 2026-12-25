'use client'

import { ReactNode } from "react";
import styled from 'styled-components'

const NoticeContainer = styled.div`
  width: 100%;

  padding: 15px;
  margin: 10px 0;

  line-height: 24px;

  font-size: 14px;
  background: #f9f9fa;
  color: #323232;

  border: 1px solid #ebecef;
`

export const AbsenceReviewVideoNotice = () => {
  return (
    <NoticeContainer>
      <span style={{ fontWeight: 'bold' }}>복습 영상 신청 공지</span>
      <br />
      <br />
      ① 복습 영상 신청은 별도의 승인 절차 없이 글을 작성해 주시면 바로 적용됩니다.
      <br />
      ② 결석 일자와 결석 사유는 '정확히' 적어 주시기 바랍니다. 
      <br />
      ③ 결석하는 수업 당일에 확인하고 답변을 드립니다.
    </NoticeContainer>
  )
}

export const AbsenceMakeupClassNotice = ({
  children,
}: {
  children?: ReactNode;
}) => {
  return (
    <NoticeContainer>
      <span style={{ fontWeight: "bold" }}>타 지점 보강 신청 공지</span>
      <br />
      <br />
      ① 타 지점 보강 신청은 별도의 승인 절차 없이 글을 작성해 주시고
      보강하시는 지점으로 출석하시면 됩니다.
      <br />
      ② 결석 일자와 보강 수업 희망 지점을 '정확히' 적어 주시기 바랍니다.
      <br />
      ③ 보강하시는 지점에서 출석 확인을 할 때, 이름과 원래의 수업 지점을 말씀해주세요.
      <br />
      ④ 보강하는 날짜에 출석 확인 후, 답변을 드립니다.

      {children && (
        <>
          <br />
          <br />
          {children}
        </>
      )}
    </NoticeContainer>
  );
};
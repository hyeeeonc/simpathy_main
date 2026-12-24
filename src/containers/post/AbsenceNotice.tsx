'use client'

import { ReactNode } from "react";
import styled from 'styled-components'
import EditableNotice from './EditableNotice'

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

export const AbsenceReviewVideoNotice = ({ text }: { text: string }) => (
  <EditableNotice text={text} />
)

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
      ④ 보강 수업에 참석한 뒤 보강 신청 목록에서 처리 상태를 확인해 주세요.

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
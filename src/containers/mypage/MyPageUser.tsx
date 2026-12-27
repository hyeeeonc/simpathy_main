'use client'

import styled from 'styled-components'

const MyPageUserContainer = styled.div`
  display: flex;
  align-items: center;

  width: 100%;
  min-height: 150px;

  margin-top: 40px;
  padding: 20px;

  color: white;

  border-radius: 20px;

  background: rgb(10, 24, 41);
  background: linear-gradient(
    90deg,
    rgba(10, 24, 41, 1) 0%,
    rgba(27, 89, 158, 1) 50%,
    rgba(63, 118, 176, 1) 100%
  );

  box-shadow: 0 0 5em 0 rgba(0, 0, 0, 0.2);

  @media (max-width: 767px) {
    flex-direction: column;
    justify-content: center;

    min-height: 110px;
    border-radius: 10px;
  }
`

const MyPageUserDataContainer = styled.div`
  display: flex;

  padding-left: 10px;

  @media (max-width: 767px) {
    padding-left: 0;
  }
`

const MyPageUserNameWrapper = styled.div`
  font-size: 1rem;
  font-weight: bold;
  @media (max-width: 767px) {
    font-size: 0.75rem;
  }
`

const MyPageUserNameBold = styled.span`
  font-size: 3rem;

  @media (max-width: 767px) {
    font-size: 2rem;
  }
`

const MyPageUser = ({ name }: { name: string }) => {
  return (
    <MyPageUserContainer>
      <MyPageUserDataContainer>
        <MyPageUserNameWrapper>
          <MyPageUserNameBold>{name}</MyPageUserNameBold>님, 반갑습니다.
        </MyPageUserNameWrapper>
      </MyPageUserDataContainer>
    </MyPageUserContainer>
  )
}

export default MyPageUser

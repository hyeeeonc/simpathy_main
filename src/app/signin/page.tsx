'use client'

import SignInForm from '@/containers/auth/SignInForm'
import styled from 'styled-components'

const LoginNotice = styled.div`
  width: 100%;
  text-align: center;

  font-size: 0.8rem;
  color: gray;

  margin-top: 20px;
`

function Login() {
  return (
    <div className="flex flex-wrap w-full mt-[50px] mb-[100px]">
      <div className="flex flex-col w-full md:w-2/3">
        <div className="flex justify-center pt-12 md:justify-start md:pl-12 md:-mb-24"></div>
        <div className="flex flex-col justify-center px-8 pt-8 my-auto md:justify-start md:pt-0 md:px-24 lg:px-32">
          <p className="text-3xl text-center font-bold">반갑습니다</p>
          <SignInForm />
          <LoginNotice>
            회원 초기 설정
            <br />
            ID : 학원(한 칸 띄우고)이름
            <br />
            (ex. 목동시대 ○○○ / 분당대찬 ○○○ /
            <br />
            대치예섬금 ○○○ / 대치예섬토 ○○○)
            <br />
            <br />
            PW : 생년월일 6자리
            <br />
            (ex. 080101)
            <br />
            <br />*
            <br />
            비밀번호는 홈페이지 우상단
            <br />
            'MYPAGE' → '비밀번호 변경하기'에서 변경하실 수 있습니다.
          </LoginNotice>
        </div>
      </div>
      <div className="w-1/3 shadow-2xl flex items-center justify-center md:h-[800px] overflow-hidden">
        <img
          className="hidden object-cover w-full h-screen md:block"
          src="/images/signin/login.jpg"
        />
      </div>
    </div>
  )
}

export default Login

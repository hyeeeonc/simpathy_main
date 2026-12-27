'use client'

import {
  ContentBoxCellContainer,
  ContentBoxCellContentContainer,
  ContentBoxCellTitle,
  ContentBoxCellContentWrapper,
  ContentBoxCellContentTitle,
  ContentBoxCellContent,
  ContentBoxClickableContentWrapper,
} from '@/components/ContentBox'
import { ChangeEvent, FormEvent, useState } from 'react'
import { Grade, User } from '@/types/auth'
import { Branch } from '@/types/branch'
import UserList from './UserList'

export type MemberOptions = { operator: boolean; grades: Grade[]; branches: Branch[] }

const AdminUser = ({ operator, grades, branches }: MemberOptions) => {
  const editable = grades.filter(g => operator || g.grade_id > 2)
  const [user, setUser] = useState<User>({
    user_id: '',
    user_pw: '',
    user_name: '',
    user_phone: '',
    user_parent_phone: '',
    grade_id: editable[0]?.grade_id ?? 0,
    branch_id: branches[0]?.branch_id ?? 0,
  })

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name === 'grade_id' || name === 'branch_id') {
      setUser(prevData => ({
        ...prevData,
        [name]: Number(value),
      }))
      return
    }
    setUser(prevData => ({
      ...prevData,
      [name]: value,
    }))
  }

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === 'grade_id' || name === 'branch_id') {
      setUser(prevData => ({
        ...prevData,
        [name]: Number(value),
      }))
      return
    }
    setUser(prevData => ({
      ...prevData,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (
      Object.entries(user).some(
        ([key, value]) => key !== 'user_parent_phone' && !value,
      )
    ) {
      alert('모든 값을 입력해주세요.')
      return
    }

    try {
      const response = await fetch('/api/user/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      })

      if (response.ok) {
        alert('정상적으로 반영되었습니다.')
        location.reload()
      } else {
        alert(response.status === 409 ? '계정 중복 또는 등급과 지점을 확인해 주세요.' : '회원 정보와 비밀번호를 확인해 주세요. 비밀번호는 8자 이상, 72바이트 이내입니다.')
      }
    } catch {
      alert('회원 등록에 실패했습니다.')
    }
  }

  return (
    <>
      <ContentBoxCellContainer>
        <ContentBoxCellTitle style={{ width: '100%' }}>
          신규 유저 등록
        </ContentBoxCellTitle>
        <ContentBoxCellContentContainer>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>계정</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <input
                name="user_id"
                value={user.user_id}
                onChange={handleChange}
                type="text"
                placeholder="지점 이름"
              />
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>이름</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <input
                name="user_name"
                value={user.user_name}
                onChange={handleChange}
                type="text"
                placeholder="이름"
              />
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>비밀번호</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <input
                name="user_pw"
                value={user.user_pw}
                onChange={handleChange}
                type="password" autoComplete="new-password"
                placeholder="8자 이상, 72바이트 이내"
              />
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>연락처</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <input
                name="user_phone"
                value={user.user_phone}
                onChange={handleChange}
                type="text"
                placeholder="010-XXXX-XXXX"
              />
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>
              부모님 연락처
            </ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <input
                name="user_parent_phone"
                value={user.user_parent_phone}
                onChange={handleChange}
                type="text"
                placeholder="010-XXXX-XXXX"
              />
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>회원 등급</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <select
                name="grade_id"
                value={user.grade_id}
                onChange={handleSelectChange}
              >
                {editable.map((grade, index) => (
                  <option key={index} value={grade.grade_id}>
                    {grade.grade_name}
                  </option>
                ))}
              </select>
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxCellContentWrapper>
            <ContentBoxCellContentTitle>등록 지점</ContentBoxCellContentTitle>
            <ContentBoxCellContent style={{ fontWeight: 'normal' }}>
              <select
                name="branch_id"
                value={user.branch_id}
                onChange={handleSelectChange}
              >
                {branches?.map((branch, index) => (
                  <option key={index} value={branch.branch_id}>
                    {branch.branch_name}
                  </option>
                ))}
              </select>
            </ContentBoxCellContent>
          </ContentBoxCellContentWrapper>
          <ContentBoxClickableContentWrapper
            style={{
              color: '#797b84',
              display: 'flex',
              justifyContent: 'center',
            }}
            onClick={handleSubmit}
          >
            유저 등록
          </ContentBoxClickableContentWrapper>
        </ContentBoxCellContentContainer>
      </ContentBoxCellContainer>

      <ContentBoxCellContainer>
        <ContentBoxCellTitle style={{ width: '100%' }}>
          유저 관리
        </ContentBoxCellTitle>
        <UserList grades={grades} branches={branches} operator={operator} />
      </ContentBoxCellContainer>
    </>
  )
}

export default AdminUser

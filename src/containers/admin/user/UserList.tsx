import {
  ContentBoxCellContent,
  ContentBoxCellContentContainer,
  ContentBoxCellContentTitle,
  ContentBoxCellContentWrapper,
} from '@/components/ContentBox'
import type { MemberOptions } from './AdminUser'
import { UserNoPw } from '@/types/auth'
import {
  Select,
  Option,
  Input,
  Button,
  Card,
  Typography,
} from '@material-tailwind/react'
import { useEffect, useState } from 'react'
import styled from 'styled-components'
import UserUpdate from './UserUpdate'
import UserAllUpdate from './UserAllUpdate'

const UserListContainer = styled.div`
  width: 100%;
`

const UserListSelectorTitle = styled.div`
  width: 100%;

  font-size: 1.1rem;
  font-weight: 600;

  margin-bottom: 20px;
`

const UserListSelectorContainer = styled.div`
  display: flex;

  width: 100%;

  margin: 20px 0;

  gap: 10px;

  @media (max-width: 767px) {
    flex-direction: column;
  }
`

const TABLE_HEAD = ['계정', '등급', '지점', '연락처', '부모님 연락처', '']

const UserList = ({ operator, grades, branches }: MemberOptions) => {
  const editable = grades.filter(g => operator || g.grade_id > 2)
  // 필터
  const [name, setName] = useState<string>('')
  const [phone, setPhone] = useState<string>('')
  const [branch, setBranch] = useState<number>(0)
  const [grade, setGrade] = useState<number>(0)

  // 유저 리스트
  const [users, setUsers] = useState<UserNoPw[]>()
  const [updateUser, setUpdateUser] = useState<UserNoPw>()

  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set())
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/user/getUserAll', { cache: 'no-store', signal: controller.signal })
      .then(res => res.ok ? res.json() : [])
      .then(data => { if (!controller.signal.aborted) setUsers(data) })
      .catch(() => { if (!controller.signal.aborted) alert('회원 목록을 불러오지 못했습니다.') })
    return () => controller.abort()
  }, [revision])

  const showUsers = users?.filter(user =>
    user.user_id.includes(name) &&
    ((user.user_phone ?? '').includes(phone) || user.user_parent_phone?.includes(phone)) &&
    (!branch || user.branch_id === branch) && (!grade || user.grade_id === grade),
  ) ?? []
  const canEdit = (user: UserNoPw) => user.user_id !== '(알 수 없음)' && (operator || user.grade_id > 2)
  const selectable = showUsers.filter(canEdit)

  // modal
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const onClose = () => {
    setIsOpen(false)
    setSelectedUsers(new Set())
    setUsers(undefined)
    setRevision(value => value + 1)
  }

  // 체크박스 상태 관리

  const toggleSelectUser = (userId: string) => {
    const newSelectedUsers = new Set(selectedUsers)
    if (newSelectedUsers.has(userId)) {
      newSelectedUsers.delete(userId)
    } else {
      newSelectedUsers.add(userId)
    }
    setSelectedUsers(newSelectedUsers)
  }

  const toggleSelectAll = () => {
    if (selectable.length > 0 && selectedUsers.size === selectable.length) {
      setSelectedUsers(new Set())
    } else {
      const allUserIds = selectable.map(user => user.user_id)
      setSelectedUsers(new Set(allUserIds))
    }
  }

  const [isAllOpen, setIsAllOpen] = useState<boolean>(false)
  const onAllClose = () => {
    setIsAllOpen(false)
  }

  return (
    <UserListContainer>
      <ContentBoxCellContentContainer>
        <UserListSelectorTitle>
          필터, {showUsers?.length} 명
        </UserListSelectorTitle>
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>이름 검색</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <Input
              value={name}
              onChange={e => {
                setSelectedUsers(new Set())
                setName(e.target.value)
              }}
              label="계정"
              crossOrigin={undefined}
            />
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>

        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>연락처 검색</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <Input
              value={phone}
              onChange={e => {
                setSelectedUsers(new Set())
                setPhone(e.target.value)
              }}
              label="전화번호"
              crossOrigin={undefined}
            />
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>

        <UserListSelectorContainer>
          <Select
            label="등록 지점" value={branch ? String(branch) : ''}
            onChange={(e: any) => {
              setSelectedUsers(new Set())
              setBranch(Number(e))
            }}
          >
            {branches?.map(branch => (
              <Option
                key={branch.branch_id}
                value={branch.branch_id.toString()}
              >
                {branch.branch_name}
              </Option>
            ))}
          </Select>
          <Select
            label="등급" value={grade ? String(grade) : ''}
            onChange={(e: any) => {
              setSelectedUsers(new Set())
              setGrade(Number(e))
            }}
          >
            {grades?.map(grade => (
              <Option key={grade.grade_id} value={grade.grade_id.toString()}>
                {grade.grade_name}
              </Option>
            ))}
          </Select>
        </UserListSelectorContainer>
        <Button
          color="red"
          fullWidth
          onClick={() => {
            setSelectedUsers(new Set())
            setName('')
            setPhone('')
            setBranch(0)
            setGrade(0)
          }}
        >
          필터 초기화
        </Button>

        <Button
          style={{ marginTop: '10px' }}
          color="green"
          fullWidth
          onClick={() => {
            setIsAllOpen(true)
          }}
        >
          {selectedUsers.size}명 일괄 수정
        </Button>
      </ContentBoxCellContentContainer>

      <Card className="h-full w-full overflow-scroll mt-10">
        <table className="w-full min-w-max table-auto text-left">
          <thead>
            <tr>
              <th className="border-b border-blue-gray-100 bg-blue-gray-50 p-4">
                <input
                  type="checkbox"
                  checked={selectable.length > 0 && selectedUsers.size === selectable.length}
                  onChange={toggleSelectAll}
                />
              </th>
              {TABLE_HEAD.map(head => (
                <th
                  key={head}
                  className="border-b border-blue-gray-100 bg-blue-gray-50 p-4"
                >
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal leading-none opacity-70"
                  >
                    {head}
                  </Typography>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {showUsers?.map((user, index) => {
              const isLast = index === showUsers.length - 1
              const classes = isLast
                ? 'p-4'
                : 'p-4 border-b border-blue-gray-50'
              const gradeName = grades.find(
                g => g.grade_id === user.grade_id,
              )?.grade_name
              const branchName = branches.find(
                b => b.branch_id === user.branch_id,
              )?.branch_name

              return (
                <tr key={index}>
                  <td className={classes}>
                    <input
                      type="checkbox"
                      disabled={!canEdit(user)}
                      checked={selectedUsers.has(user.user_id)}
                      onChange={() => toggleSelectUser(user.user_id)}
                    />
                  </td>
                  <td className={classes}>
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {user.user_id}
                    </Typography>
                  </td>
                  <td className={classes}>
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {gradeName}
                    </Typography>
                  </td>
                  <td className={classes}>
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {branchName}
                    </Typography>
                  </td>
                  <td className={classes}>
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {user.user_phone}
                    </Typography>
                  </td>
                  <td className={classes}>
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {user.user_parent_phone}
                    </Typography>
                  </td>
                  <td className={classes}>
                    <Typography
                      style={{ cursor: 'pointer' }}
                      variant="small"
                      color="blue-gray"
                      className="font-medium"
                      onClick={() => {
                        if (!canEdit(user)) return
                        setIsOpen(true)
                        setUpdateUser(user)
                      }}
                    >
                      {canEdit(user) ? 'Edit' : ''}
                    </Typography>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      {isOpen && updateUser && <UserUpdate
        operator={operator}
        isOpen={isOpen}
        onClose={onClose}
        user={updateUser}
        grades={editable}
        branches={branches}
      />}

      <UserAllUpdate
        isOpen={isAllOpen}
        onClose={onAllClose}
        users={selectedUsers}
        grades={editable}
        branches={branches}
      />
    </UserListContainer>
  )
}

export default UserList

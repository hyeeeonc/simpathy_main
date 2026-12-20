'use client'

import { useEffect, useRef, useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import styled, { css } from 'styled-components'
import { HeaderButtons } from '@/components/Buttons'
import * as XLSX from 'xlsx-js-style'

type ValuePiece = Date | null
type Value = ValuePiece | [ValuePiece, ValuePiece]

type Branch = {
  branch_id: number
  branch_name: string
}

type User = {
  user_id: string
  user_name: string
  user_phone?: string
  user_parent_phone?: string
  branch_id: number
  grade_id: number
}

type AttendStatus = 'O' | 'O_VIDEO' | 'O_OTHER_BRANCH' | 'X'

const ATTEND_LABELS: Record<AttendStatus, string> = {
  O: 'O',
  O_VIDEO: 'O(영상)',
  O_OTHER_BRANCH: 'O(타지점)',
  X: 'X',
}

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
  th, td {
    border: 1px solid #e5e7eb;
    padding: 6px 8px;
    text-align: center;
  }
  th {
    background: #f1f5f9;
    font-weight: bold;
  }
`

const TableWrapper = styled.div`
  max-height: 600px;
  overflow-y: auto;
  margin-top: 10px;
`

const AttendDashboardSummaryBox = styled.div`
  background: #f8fafc;
  border-radius: 16px;
  box-shadow: 0 2px 8px 0 rgba(56, 63, 70, 0.06);
  padding: 28px 24px 20px 24px;
  margin-top: 16px;
  font-size: 14px;
  color: #222;
`

const AttendDashboardSummaryRow = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 8px;
`

const AttendDashboardSummaryLabel = styled.div`
  min-width: 110px;
  font-size: 14px;
  margin-right: 8px;
`

const AttendDashboardSummaryValue = styled.div`
  font-size: 15px;
  color: #222;
  font-weight: 500;
  white-space: pre-line;
`

const AttendDashboardSummarySection = styled.div`
  margin-top: 18px;
  margin-bottom: 8px;
  border-top: 1px solid #e5e7eb;
  padding-top: 10px;
`

const AttendDashboardTextarea = styled.textarea`
  width: 100%;
  min-height: 80px;
  margin-bottom: 18px;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  background: #f9fafb;
  box-sizing: border-box;
  resize: vertical;
  transition: border 0.2s;
  &:focus {
    border: 1.5px solid #7dd3fc;
    outline: none;
    background: #fff;
  }
  &::placeholder {
    color: #b0b0b0;
    font-size: 13px;
  }
`

const AttendDashboardTableContainer = styled.div`
  max-height: 600px;
  overflow-y: auto;
  margin-top: 18px;
  border: 2px solid #bfc7d1;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px 0 rgba(56, 63, 70, 0.04);
  padding: 12px 0 12px 0;
`

function DashBoard({ branches, grades }: {
  branches: Branch[]
  grades: { grade_id: number; grade_name: string }[]
}) {
  const moment = require('moment')
  const [value, onChange] = useState<Value>(new Date())
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const attendanceRequest = useRef<AbortController | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [attend, setAttend] = useState<Record<string, AttendStatus>>({})
  const [note, setNote] = useState<Record<string, string>>({})
  const [refund, setRefund] = useState<number>(0)
  const [newcomer, setNewcomer] = useState<number>(0)
  const [reregister, setReregister] = useState<number>(0)
  const [branchMove, setBranchMove] = useState<string>('')
  const [branchMoveCount, setBranchMoveCount] = useState<number>(0)
  const [newStudent, setNewStudent] = useState<string>('')
  const [absentStudent, setAbsentStudent] = useState<string>('')
  const [refundStudent, setRefundStudent] = useState<string>('')
  const [specialNote, setSpecialNote] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<AttendStatus | 'ALL'>('ALL')
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [searchType, setSearchType] = useState<'name' | 'phone'>('name')

  // 학생 추가 모달 상태
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newStudentName, setNewStudentName] = useState('')
  const [newStudentPhone, setNewStudentPhone] = useState('')
  const [newStudentParentPhone, setNewStudentParentPhone] = useState('')
  const [newStudentGrade, setNewStudentGrade] = useState<number>(grades[0]?.grade_id ?? 0)

  // 요약 계산
  const presentCount = Object.values(attend).filter(v => v === 'O').length
  const absentCount = Object.values(attend).filter(v => v !== 'O').length
  const totalCount = presentCount + absentCount

  // 보강 영상/타지점 명단 자동 집계
  const videoOList = users.filter(u => attend[u.user_id] === 'O_VIDEO').map(u => u.user_name)
  const videoXList = users.filter(u => attend[u.user_id] === 'X').map(u => u.user_name)
  const otherBranchList = users.filter(u => attend[u.user_id] === 'O_OTHER_BRANCH').map(u => u.user_name)

  // 입력된 정보가 하나라도 있는지 체크
  const hasAnyInput =
    Object.keys(attend).length > 0 ||
    Object.keys(note).length > 0 ||
    refund > 0 ||
    newcomer > 0 ||
    reregister > 0 ||
    branchMoveCount > 0 ||
    branchMove ||
    newStudent ||
    absentStudent ||
    refundStudent ||
    specialNote

  useEffect(() => () => attendanceRequest.current?.abort(), [])

  const resetAttendance = () => {
    attendanceRequest.current?.abort()
    attendanceRequest.current = null
    setIsLoading(false)
    setAttend({})
    setNote({})
    setBranchMove('')
    setNewStudent('')
    setAbsentStudent('')
    setRefundStudent('')
    setSpecialNote('')
    setRefund(0)
    setNewcomer(0)
    setReregister(0)
    setBranchMoveCount(0)
    setUsers([])
  }

  const confirmSelectionChange = () =>
    !hasAnyInput || window.confirm('모든 내용이 삭제됩니다. 계속하시겠습니까?')

  const handleCalendarChange = (date: Value) => {
    if (!confirmSelectionChange()) return
    resetAttendance()
    onChange(date)
    setSelectedBranch(null)
  }

  const handleBranchChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!confirmSelectionChange()) return

    const branchId = Number(e.target.value)
    resetAttendance()
    setSelectedBranch(branchId || null)
    if (!branchId || !value) return

    const controller = new AbortController()
    attendanceRequest.current = controller
    setIsLoading(true)

    try {
      const res = await fetch('/api/attend/getAttendByDate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: moment(value).format('YYYY-MM-DD'),
          branch_id: branchId,
        }),
        signal: controller.signal,
      })

      if (res.status === 404) {
        const roster = await fetch('/api/user/getUserAll', {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!roster.ok) throw new Error('학생 목록을 불러오는데 실패했습니다.')

        const data: User[] = await roster.json()
        if (controller.signal.aborted) return
        const students = data.filter(
          u => u.branch_id === branchId && grades.some(grade => grade.grade_id === u.grade_id),
        )
        setUsers(students)
        setAttend(Object.fromEntries(students.map(u => [u.user_id, 'O' as const])))
        return
      }

      const data = await res.json()
      if (controller.signal.aborted) return
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '데이터를 불러오는데 실패했습니다.')
      }

      const students: (User & { status: AttendStatus; note?: string })[] =
        data.data.users
      setUsers(students)
      setAttend(Object.fromEntries(students.map(u => [u.user_id, u.status])))
      setNote(Object.fromEntries(students.map(u => [u.user_id, u.note ?? ''])))

      const summary = data.data.summary
      if (summary) {
        setRefund(summary.refund ?? 0)
        setNewcomer(summary.newcomer ?? 0)
        setReregister(summary.reregister ?? 0)
        setBranchMoveCount(summary.branch_move ?? 0)
        setBranchMove(summary.branch_move_detail ?? '')
        setNewStudent(summary.newcomer_student ?? '')
        setAbsentStudent(summary.absent_student ?? '')
        setRefundStudent(summary.refund_student ?? '')
        setSpecialNote(summary.special_note ?? '')
      }
    } catch (error) {
      if (controller.signal.aborted) return
      setSelectedBranch(null)
      alert(error instanceof Error ? error.message : '데이터를 불러오는데 실패했습니다.')
    } finally {
      if (attendanceRequest.current === controller) {
        attendanceRequest.current = null
        setIsLoading(false)
      }
    }
  }

  // 출석 상태 변경
  const handleAttendChange = (user_id: string, status: AttendStatus) => {
    setAttend(prev => ({ ...prev, [user_id]: status }))
  }

  // 비고 변경
  const handleNoteChange = (user_id: string, value: string) => {
    setNote(prev => ({ ...prev, [user_id]: value }))
  }

  // 제출
  const handleSubmit = async () => {
    if (users.some(u => !attend[u.user_id])) {
      alert('모든 학생의 출석 상태를 선택해주세요.')
      return
    }
    const res = await fetch('/api/attend/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        branch_id: selectedBranch,
        date: moment(value).format('YYYY-MM-DD'),
        attendances: users.map(u => ({
          user_id: u.user_id,
          user_name: u.user_name,
          user_phone: u.user_phone,
          user_parent_phone: u.user_parent_phone,
          grade_id: u.grade_id,
          status: attend[u.user_id],
          note: note[u.user_id] || ''
        })),
        summary: {
          refund,
          newcomer,
          reregister,
          branch_move: branchMoveCount,
          special_note: specialNote,
          newcomer_student: newStudent,
          absent_student: absentStudent,
          refund_student: refundStudent,
          branch_move_detail: branchMove
        }
      })
    })
    const data = await res.json()
    if (res.ok && data.ok) alert('제출 완료!')
    else alert('제출 실패: ' + (data.error || '알 수 없는 오류'))
  }

  // 필터링된 학생 리스트 계산
  const filteredUsers = users.filter(user => {
    // 출석상태 필터링
    const statusMatch = statusFilter === 'ALL' ? true : attend[user.user_id] === statusFilter
    
    // 검색어 필터링
    const searchMatch = searchTerm === '' ? true : 
      searchType === 'name' 
        ? user.user_name.includes(searchTerm)
        : (user.user_phone || '').includes(searchTerm) || (user.user_parent_phone || '').includes(searchTerm)
    
    return statusMatch && searchMatch
  })

  // 날짜를 "5월 17일" 형식으로 변환
  const getMonthDay = (date: Date) => {
    if (!date) return ''
    const d = new Date(date)
    return `${d.getMonth() + 1}.${d.getDate()}`
  }

  // 엑셀 다운로드 함수
  const handleExcelDownload = () => {
    const dateStr = getMonthDay(value as Date)
    // wsData 생성 및 줄 수 추적
    const wsData = [['이름', dateStr]]
    const rowIndexes: number[] = [] // 각 유저의 실제 시작 row
    let currentRow = 2
    filteredUsers.forEach(user => {
      const name = user.user_name
      const status = ATTEND_LABELS[attend[user.user_id] || 'O']
      wsData.push([name, status])
      rowIndexes.push(currentRow)
      // status에 줄바꿈이 있으면 줄 수만큼 row 증가
      const lineCount = (status.match(/\n/g) || []).length + 1
      currentRow += lineCount
    })
    const ws = XLSX.utils.aoa_to_sheet(wsData)

    // 스타일 적용: 정확한 row 인덱스 사용
    filteredUsers.forEach((user, idx) => {
      const status = ATTEND_LABELS[attend[user.user_id] || 'O']
      const cellRef = `B${rowIndexes[idx]}`
      if (ws[cellRef]) {
        if (status === 'O(영상)' || status === 'O(타지점)') {
          ws[cellRef].s = {
            alignment: { horizontal: 'center', vertical: 'center' },
            fill: { fgColor: { rgb: 'C6EFCE' } },
            font: { color: { rgb: '006100' }, bold: false }
          }
        } else if (status === 'X') {
          ws[cellRef].s = {
            alignment: { horizontal: 'center', vertical: 'center' },
            fill: { fgColor: { rgb: 'FFC7CE' } },
            font: { color: { rgb: '9C0006' }, bold: false }
          }
        } else {
          ws[cellRef].s = {
            alignment: { horizontal: 'center', vertical: 'center' },
            font: { color: { rgb: '000000' }, bold: false }
          }
        }
      }
    })

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '출석명단')
    XLSX.writeFile(wb, `${branches.find(b => b.branch_id === selectedBranch)?.branch_name}출석명단_${dateStr}.xlsx`)
  }

  // 학생 추가 핸들러
  const handleAddStudent = () => {
    if (!newStudentName.trim()) {
      alert('학생 이름을 입력해주세요.')
      return
    }

    if (!newStudentGrade) {
      alert('출석에 사용할 등급을 먼저 추가해 주세요.')
      return
    }

    const newUser: User = {
      user_id: `temp_${Date.now()}`,
      user_name: newStudentName,
      user_phone: newStudentPhone || undefined,
      user_parent_phone: newStudentParentPhone || undefined,
      branch_id: selectedBranch!,
      grade_id: newStudentGrade
    }

    setUsers(prev => {
      const next = [...prev, newUser]
      next.sort((a, b) => a.user_name.localeCompare(b.user_name, 'ko'))
      return next
    })
    setAttend(prev => ({ ...prev, [newUser.user_id]: 'O' }))

    setNewStudentName('')
    setNewStudentPhone('')
    setNewStudentParentPhone('')
    setNewStudentGrade(grades[0]?.grade_id ?? 0)
    setIsAddModalOpen(false)
  }

  // 학생 삭제 핸들러
  const handleDeleteStudent = (userId: string) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return

    setUsers(prev => prev.filter(u => u.user_id !== userId))
    setAttend(prev => {
      const newAttend = { ...prev }
      delete newAttend[userId]
      return newAttend
    })
    setNote(prev => {
      const newNote = { ...prev }
      delete newNote[userId]
      return newNote
    })
  }

  return (
    <div
      style={{
        width: 1100,
        display: 'flex',
        gap: 28,
        margin: '0 auto'
      }}
    >
      {/* 왼쪽: 달력 + 요약 */}
      <div style={{ width: 330 }}>
        <Calendar
          onChange={handleCalendarChange}
          formatDay={(locale, date) => moment(date).format('D')}
          value={value}
          className="text-sm"
        />
        <div className="text-gray-500 mt-4 mb-4" style={{ fontSize: 13 }}>
          {moment(value).format('YYYY년 MM월 DD일')}
        </div>
        <AttendDashboardSummaryBox>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>총원 : {totalCount}명</AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>결석 : {absentCount}명 </AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>출석 : {presentCount}명 </AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>신규 : {newcomer}명 </AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>환불 : {refund}명 </AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>
          <AttendDashboardSummaryRow>
            <AttendDashboardSummaryLabel>재등록 : {reregister}명 </AttendDashboardSummaryLabel>
          </AttendDashboardSummaryRow>

          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>지점 이동 - {branchMoveCount}명</AttendDashboardSummaryLabel>
            <br />
            <AttendDashboardSummaryValue>
              {branchMove || '-'}
            </AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[신규생] - {newcomer}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{newStudent || '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[결석생] - {absentCount}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{absentStudent || '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[보강 영상 수강 O] - {videoOList.length}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{videoOList.length > 0 ? videoOList.join(', ') : '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[보강 영상 수강 X] - {videoXList.length}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{videoXList.length > 0 ? videoXList.join(', ') : '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[타지점 보강] - {otherBranchList.length}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{otherBranchList.length > 0 ? otherBranchList.join(', ') : '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[환불생] - {refund}명</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>{refundStudent || '-'}</AttendDashboardSummaryValue>
          </AttendDashboardSummarySection> <br />
          <AttendDashboardSummarySection>
            <AttendDashboardSummaryLabel>[특이사항]</AttendDashboardSummaryLabel>
            <AttendDashboardSummaryValue>
              {specialNote || '-'}
            </AttendDashboardSummaryValue>
          </AttendDashboardSummarySection>
        </AttendDashboardSummaryBox>
      </div>

      {/* 오른쪽: 날짜+지점 모두 선택 시에만 표시 */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* 지점 선택 */}
        <div className="mb-4">
          <select
            value={selectedBranch ?? ''}
            onChange={handleBranchChange}
            style={{ height: 36, fontSize: 15, borderRadius: 6, border: '1px solid #e5e7eb', padding: '0 10px' }}
          >
            <option value="">지점(학원) 선택</option>
            {branches.map(b => (
              <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>
            ))}
          </select>
        </div>

        {/* 날짜와 지점이 모두 선택된 경우에만 나머지 메뉴 표시 */}
        {isLoading && <p role="status">출석 데이터를 불러오는 중입니다.</p>}
        {selectedBranch && value && !isLoading && (
          <>
            {/* 환불/신규/재등록/지점이동 입력 */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div>
                <label>환불: </label>
                <input
                  type="number"
                  min={0}
                  value={refund}
                  onChange={e => setRefund(Number(e.target.value))}
                  style={{ width: 60, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                />
              </div>
              <div>
                <label>신규: </label>
                <input
                  type="number"
                  min={0}
                  value={newcomer}
                  onChange={e => setNewcomer(Number(e.target.value))}
                  style={{ width: 60, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                />
              </div>
              <div>
                <label>재등록: </label>
                <input
                  type="number"
                  min={0}
                  value={reregister}
                  onChange={e => setReregister(Number(e.target.value))}
                  style={{ width: 60, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                />
              </div>
              <div>
                <label>지점 이동: </label>
                <input
                  type="number"
                  min={0}
                  value={branchMoveCount}
                  onChange={e => setBranchMoveCount(Number(e.target.value))}
                  style={{ width: 60, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                />
              </div>
            </div>

            {/* 필터 + 검색 영역 */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'center' }}>
              <div>
                <label>출석상태: </label>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value as AttendStatus | 'ALL')}
                  style={{ 
                    height: 36, 
                    fontSize: 15, 
                    borderRadius: 6, 
                    border: '1px solid #e5e7eb', 
                    padding: '0 10px',
                    marginLeft: 8
                  }}
                >
                  <option value="ALL">전체</option>
                  <option value="O">O</option>
                  <option value="O_VIDEO">O(영상)</option>
                  <option value="O_OTHER_BRANCH">O(타지점)</option>
                  <option value="X">X</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select
                  value={searchType}
                  onChange={e => setSearchType(e.target.value as 'name' | 'phone')}
                  style={{ 
                    height: 36, 
                    fontSize: 15, 
                    borderRadius: 6, 
                    border: '1px solid #e5e7eb', 
                    padding: '0 10px'
                  }}
                >
                  <option value="name">이름</option>
                  <option value="phone">휴대폰</option>
                </select>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder={searchType === 'name' ? "이름으로 검색" : "휴대폰으로 검색"}
                  style={{ 
                    height: 36, 
                    fontSize: 15, 
                    borderRadius: 6, 
                    border: '1px solid #e5e7eb', 
                    padding: '0 10px',
                    width: 200
                  }}
                />
              </div>
            </div>

            {/* 엑셀 다운로드 버튼 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <button
                onClick={() => setIsAddModalOpen(true)}
                style={{
                  background: '#4f8cff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '8px 18px',
                  fontSize: 15,
                  cursor: 'pointer',
                  marginRight: 8
                }}
              >
                학생 추가
              </button>
              <button
                onClick={handleExcelDownload}
                style={{
                  background: '#4f8cff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '8px 18px',
                  fontSize: 15,
                  cursor: 'pointer'
                }}
              >
                엑셀 다운로드
              </button>
            </div>

            {/* 학생 리스트 */}
            <AttendDashboardTableContainer>
              <Table>
                <thead>
                  <tr>
                    <th>번호</th>
                    <th>이름</th>
                    <th>휴대폰</th>
                    <th>부모님휴대폰</th>
                    <th>출석상태</th>
                    <th>비고</th>
                    <th>관리</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, idx) => (
                    <tr key={u.user_id}>
                      <td>{idx + 1}</td>
                      <td>{u.user_name}</td>
                      <td>{u.user_phone || '-'}</td>
                      <td>{u.user_parent_phone || '-'}</td>
                      <td>
                        <select
                          value={attend[u.user_id] || 'O'}
                          onChange={e => handleAttendChange(u.user_id, e.target.value as AttendStatus)}
                          style={{ width: 100, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                        >
                          <option value="O">O</option>
                          <option value="O_VIDEO">O(영상)</option>
                          <option value="O_OTHER_BRANCH">O(타지점)</option>
                          <option value="X">X</option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          value={note[u.user_id] || ''}
                          onChange={e => handleNoteChange(u.user_id, e.target.value)}
                          style={{ width: 120, borderRadius: 6, border: '1px solid #e5e7eb', padding: '2px 6px' }}
                          maxLength={30}
                          placeholder="비고"
                        />
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeleteStudent(u.user_id)}
                          style={{
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 4,
                            padding: '4px 8px',
                            fontSize: 13,
                            cursor: 'pointer'
                          }}
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </AttendDashboardTableContainer>

            {/* 학생 추가 모달 */}
            {isAddModalOpen && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
              }}>
                <div style={{
                  background: '#fff',
                  padding: 24,
                  borderRadius: 12,
                  width: 400,
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 'bold' }}>학생 추가</h3>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 4 }}>이름 *</label>
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={e => setNewStudentName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: 8,
                        borderRadius: 6,
                        border: '1px solid #e5e7eb'
                      }}
                      placeholder="학생 이름"
                    />
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 4 }}>휴대폰</label>
                    <input
                      type="text"
                      value={newStudentPhone}
                      onChange={e => setNewStudentPhone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: 8,
                        borderRadius: 6,
                        border: '1px solid #e5e7eb'
                      }}
                      placeholder="학생 휴대폰"
                    />
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 4 }}>부모님 휴대폰</label>
                    <input
                      type="text"
                      value={newStudentParentPhone}
                      onChange={e => setNewStudentParentPhone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: 8,
                        borderRadius: 6,
                        border: '1px solid #e5e7eb'
                      }}
                      placeholder="부모님 휴대폰"
                    />
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ display: 'block', marginBottom: 4 }}>학년</label>
                    <select
                      value={newStudentGrade}
                      onChange={e => setNewStudentGrade(Number(e.target.value))}
                      style={{
                        width: '100%',
                        padding: 8,
                        borderRadius: 6,
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      {grades.map(grade => (
                        <option key={grade.grade_id} value={grade.grade_id}>{grade.grade_name}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button
                      onClick={() => setIsAddModalOpen(false)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 6,
                        border: '1px solid #e5e7eb',
                        background: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      취소
                    </button>
                    <button
                      onClick={handleAddStudent}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 6,
                        border: 'none',
                        background: '#4f8cff',
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      추가
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 세분화 textarea */}
            <div style={{ marginTop: 28 }}>
              <AttendDashboardSummaryLabel>[지점이동] - {branchMoveCount}명</AttendDashboardSummaryLabel>
              <AttendDashboardTextarea
                value={branchMove}
                onChange={e => setBranchMove(e.target.value)}
                placeholder="지점 이동 내역을 입력하세요"
              />
              <AttendDashboardSummaryLabel>[신규생] - {newcomer}명</AttendDashboardSummaryLabel>
              <AttendDashboardTextarea
                value={newStudent}
                onChange={e => setNewStudent(e.target.value)}
                placeholder="신규생 내역을 입력하세요"
              />
              <AttendDashboardSummaryLabel>[결석생] - {absentCount}명</AttendDashboardSummaryLabel>
              <AttendDashboardTextarea
                value={absentStudent}
                onChange={e => setAbsentStudent(e.target.value)}
                placeholder="결석생 내역을 입력하세요"
              />
              <AttendDashboardSummaryLabel>[환불생] - {refund}명</AttendDashboardSummaryLabel>
              <AttendDashboardTextarea
                value={refundStudent}
                onChange={e => setRefundStudent(e.target.value)}
                placeholder="환불생 내역을 입력하세요"
              />
              <AttendDashboardSummaryLabel>[특이사항]</AttendDashboardSummaryLabel>
              <AttendDashboardTextarea
                value={specialNote}
                onChange={e => setSpecialNote(e.target.value)}
                placeholder="특이사항을 입력하세요"
                style={{ height: 500 }}
              />
            </div>

            {/* 제출 버튼 */}
            {selectedBranch && (
              <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
                <HeaderButtons as="button" onClick={handleSubmit}>
                  제출
                </HeaderButtons>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default DashBoard

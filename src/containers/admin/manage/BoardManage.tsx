'use client'

import CommentSetting from './CommentSetting'
import styled from 'styled-components'
import {
  ContentBoxCellContainer,
  ContentBoxCellContentContainer,
  ContentBoxSectionTitle,
  ContentBoxCellContentWrapper,
  ContentBoxCellContentTitle,
  ContentBoxCellContent,
  ContentBoxClickableContentWrapper,
} from '@/components/ContentBox'
import { useBoardMenu } from '@/containers/common/NavBar/BoardMenu'
import { ChangeEvent, Fragment, useState } from 'react'
import { Board, Category } from '@/types/board'
import { Grade } from '@/types/auth'
import { Input } from '@material-tailwind/react'
import CategoryUpdate from './CategoryUpdate'
import BoardUpdate from './BoardUpdate'

const CategoryItems = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  padding: 10px 0;

  border-top: 2px double black;
  border-bottom: 2px double black;

  font-weight: bold;

  @media (max-width: 767px) {
    font-size: 0.8rem;
  }
`

const CategoryTitle = styled.div`
  display: flex;
  align-items: center;

  height: 40px;

  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`

const BoardItems = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  padding: 5px 10px;

  @media (max-width: 767px) {
    font-size: 0.8rem;
  }
`

const BoardTitle = styled.div`
  display: flex;
  align-items: center;

  height: 40px;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  svg {
    margin: 0 5px;
  }

  @media (max-width: 767px) {
    font-size: 0.8rem;
  }
`

const OrderButtonContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  width: 45px;

  margin-right: 10px;

  svg {
    cursor: pointer;
  }
`

const BoardManage = ({ grades }: { grades: Grade[] }) => {
  const { boards, categories, refreshBoards, refreshCategories } = useBoardMenu()
  const [movingBoard, setMovingBoard] = useState(false)

  const [newCategoryName, setNewCategoryName] = useState<string>('')
  const [draft, setNewBoard] = useState<Omit<Board, 'board_id' | 'board_order'>>({
    board_name: '',
    board_read_auth: 1,
    board_write_auth: 1,
    category_id: 0,
    comments_enabled: true,
  })

  const [categoryModalOpen, setCategoryModalOpen] = useState<boolean>(false)
  const [boardModalOpen, setBoardModalOpen] = useState<boolean>(false)
  const [categoryModalElement, setCategoryModalElement] = useState<Category>()
  const [boardModalElement, setBoardModalElement] = useState<Board>()

  const onClose = () => {
    setBoardModalOpen(false)
    setCategoryModalOpen(false)
  }

  const newBoard = { ...draft, category_id: draft.category_id || categories[0]?.category_id || 0 }

  const handleCategoryNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCategoryName(e.target.value)
  }

  const addCategory = async () => {
    if (!newCategoryName) {
      alert('카테고리 이름을 입력해주세요.')
      return
    }

    const res = await fetch(`/api/board/addCategory`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category_name: newCategoryName,
      }),
    })

    if (res.ok) {
      alert('카테고리 추가가 완료되었습니다.')
      refreshCategories()
      setNewCategoryName('')
    } else {
      alert('카테고리 추가에 실패했습니다.')
    }
  }

  const handleBoardNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNewBoard(prevData => ({
      ...prevData,
      board_name: e.target.value,
    }))
  }

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setNewBoard(prevData => ({
      ...prevData,
      [name]: Number(value),
    }))
  }

  const addBoard = async () => {
    if (!newBoard.board_name.trim() || !newBoard.category_id ||
        !newBoard.board_read_auth || !newBoard.board_write_auth) {
      alert('모든 값을 입력해주세요.')
      return
    }

    const res = await fetch(`/api/board/addBoard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newBoard),
    })

    if (res.ok) {
      alert('게시판 추가가 완료되었습니다.')
      refreshBoards()
      setNewBoard({
        board_name: '',
        board_read_auth: 1,
        board_write_auth: 1,
        category_id: categories[0]?.category_id ?? 0,
        comments_enabled: true,
      })
    } else {
      alert(res.status === 400 ? '쓰기 범위가 읽기 범위보다 넓습니다.' : '게시판 추가에 실패했습니다.')
    }
  }

  const changeCategoryOrder = async (id: number, change: number) => {
    const index = categories.findIndex(category => category.category_id === id)
    if (index < 0 || !categories[index + change]) return

    const res = await fetch(`/api/board/changeCategoryOrder`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category_id: id,
        change: change,
      }),
    })

    if (res.ok) {
      alert('카테고리 순서 변경이 완료되었습니다.')
      refreshCategories()
    } else {
      alert('카테고리 순서 변경에 실패했습니다.')
    }
  }

  const changeBoardOrder = async (boardId: number, neighbor: Board | undefined, change: 1 | -1) => {
    if (!neighbor || movingBoard) return
    setMovingBoard(true)
    try {
      const res = await fetch('/api/board/changeBoardOrder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ board_id: boardId, neighbor_id: neighbor.board_id, change }),
      })
      if (res.ok || res.status === 409 || res.status === 404) await refreshBoards()
      if (res.ok) alert('게시판 순서 변경이 완료되었습니다.')
      else if (res.status === 409 || res.status === 404) alert('목록이 변경되었습니다. 순서를 다시 확인해 주세요.')
      else alert('게시판 순서 변경에 실패했습니다.')
    } catch {
      alert('게시판 순서를 확인하지 못했습니다. 새로고침해 주세요.')
    } finally {
      setMovingBoard(false)
    }
  }

  return (
    <ContentBoxCellContainer>
      <ContentBoxCellContentContainer>
        <ContentBoxSectionTitle>게시판 편집</ContentBoxSectionTitle>
        <div style={{ padding: '20px' }}>
          {categories.map(category => (
            <Fragment key={category.category_id}>
              <CategoryItems>
                <CategoryTitle
                  onClick={() => {
                    setCategoryModalOpen(true)
                    setCategoryModalElement(category)
                  }}
                >
                  {category.category_name}
                </CategoryTitle>
                <OrderButtonContainer>
                  <svg
                    onClick={() =>
                      changeCategoryOrder(
                        category.category_id,
                        1,
                      )
                    }
                    width="16" // 변경된 너비
                    height="16" // 변경된 높이
                    viewBox="0 0 24 24" // viewBox 추가 및 설정
                    fillRule="evenodd"
                    clipRule="evenodd"
                  >
                    <path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z" />
                  </svg>
                  <svg
                    onClick={() =>
                      changeCategoryOrder(
                        category.category_id,
                        -1,
                      )
                    }
                    width="16" // 변경된 너비
                    height="16" // 변경된 높이
                    viewBox="0 0 24 24" // viewBox 추가 및 설정
                    fillRule="evenodd"
                    clipRule="evenodd"
                  >
                    <path d="M23.245 20l-11.245-14.374-11.219 14.374-.781-.619 12-15.381 12 15.391-.755.609z" />
                  </svg>
                </OrderButtonContainer>
              </CategoryItems>
              {boards.filter(board => board.category_id === category.category_id).map((board, index, group) => (
                <BoardItems key={board.board_id}>
                  <BoardTitle
                    onClick={() => {
                      setBoardModalOpen(true)
                      setBoardModalElement(board)
                    }}
                  >
                    ┕
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                    >
                      <path d="M7 22v-16h14v7.543c0 4.107-6 2.457-6 2.457s1.518 6-2.638 6h-5.362zm16-7.614v-10.386h-18v20h8.189c3.163 0 9.811-7.223 9.811-9.614zm-10 1.614h-4v-1h4v1zm6-4h-10v1h10v-1zm0-3h-10v1h10v-1zm1-7h-17v19h-2v-21h19v2z" />
                    </svg>
                    {board.board_name}
                    <span className="ml-2 whitespace-nowrap text-xs text-gray-600">{board.comments_enabled ? '댓글 사용' : '댓글 꺼짐'}</span>
                  </BoardTitle>
                  <OrderButtonContainer>
                    <button
                      type="button"
                      aria-label={`${board.board_name} 아래로`}
                      disabled={movingBoard || !group[index + 1]}
                      className="disabled:opacity-30 disabled:pointer-events-none"
                      onClick={() => changeBoardOrder(board.board_id, group[index + 1], 1)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fillRule="evenodd" clipRule="evenodd">
                        <path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-label={`${board.board_name} 위로`}
                      disabled={movingBoard || !group[index - 1]}
                      className="disabled:opacity-30 disabled:pointer-events-none"
                      onClick={() => changeBoardOrder(board.board_id, group[index - 1], -1)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fillRule="evenodd" clipRule="evenodd">
                        <path d="M23.245 20l-11.245-14.374-11.219 14.374-.781-.619 12-15.381 12 15.391-.755.609z" />
                      </svg>
                    </button>
                  </OrderButtonContainer>
                </BoardItems>
              ))}
            </Fragment>
          ))}
        </div>
        {categoryModalOpen && categoryModalElement && <CategoryUpdate
          isOpen={categoryModalOpen}
          category={categoryModalElement}
          onClose={onClose}
          categoryRefresh={refreshCategories}
        />}

        {boardModalOpen && boardModalElement && <BoardUpdate
          isOpen={boardModalOpen}
          board={boardModalElement}
          grades={grades}
          categories={categories}
          onClose={onClose}
          boardRefresh={refreshBoards}
        />}

        <ContentBoxSectionTitle spaced>새 대분류 등록</ContentBoxSectionTitle>
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>이름</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <Input
              type="text"
              label="대분류 이름"
              onChange={handleCategoryNameChange}
              crossOrigin={undefined}
            />
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>
        <BoardItems>
          <input />
        </BoardItems>
        <ContentBoxClickableContentWrapper
          onClick={addCategory}
          style={{
            color: '#797b84',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          대분류 추가
        </ContentBoxClickableContentWrapper>

        <ContentBoxSectionTitle spaced>새 게시판 등록</ContentBoxSectionTitle>
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>이름</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <Input
              type="text"
              label="게시판 이름"
              onChange={handleBoardNameChange}
              value={newBoard.board_name}
              crossOrigin={undefined}
            />
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>읽기 권한</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <select
              name="board_read_auth"
              value={newBoard.board_read_auth}
              onChange={handleSelectChange}
            >
              {grades?.map((grade, index) => (
                <option key={index} value={grade.grade_id}>
                  {grade.grade_name}
                </option>
              ))}
            </select>
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>쓰기 권한</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <select
              name="board_write_auth"
              value={newBoard.board_write_auth}
              onChange={handleSelectChange}
            >
              {grades?.map((grade, index) => (
                <option key={index} value={grade.grade_id}>
                  {grade.grade_name}
                </option>
              ))}
            </select>
          </ContentBoxCellContent>
        </ContentBoxCellContentWrapper>
        <CommentSetting enabled={newBoard.comments_enabled}
          onChange={comments_enabled => setNewBoard(prev => ({ ...prev, comments_enabled }))} />
        <ContentBoxCellContentWrapper>
          <ContentBoxCellContentTitle>대분류</ContentBoxCellContentTitle>
          <ContentBoxCellContent>
            <select
              name="category_id"
              value={newBoard.category_id}
              onChange={handleSelectChange}
            >
              {categories.map((category, index) => (
                <option key={index} value={category.category_id}>
                  {category.category_name}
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
          onClick={addBoard}
        >
          게시판 추가
        </ContentBoxClickableContentWrapper>
      </ContentBoxCellContentContainer>
    </ContentBoxCellContainer>
  )
}

export default BoardManage

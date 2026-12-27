'use client'

import { qnaTargets } from '@/services/board/qnaFilters'
import { usePostSubmit } from './usePostSubmit'
import { WriteSessionDialog } from '@/containers/auth/WriteSessionDialog'
import { AttachmentPicker, StyledVideo, EditorHeaderConatier, EditorHeaderSelectorContainer } from './PostFields'
import QuillNoSSRWrapper from './WysiwygEditor'
import { useRef, useState } from 'react'
import styled from 'styled-components'
import {
  Input,
  Select,
  Option,
  Button,
  ButtonGroup,
} from '@material-tailwind/react'
import { Board } from '@/types/board'
import QnaNotice from '../post/QnaNotice'
import AbsenceNotice from '../post/AbsenceNotice'
import type { SiteContent } from '@/services/siteSettingsDefaults'

const EditorQnaNoticeContainer = styled.div`
  width: 100%;

  padding: 15px;
  margin: 10px 0;

  line-height: 24px;

  font-size: 14px;
  background: #f9f9fa;
  color: #323232;

  border: 1px solid #ebecef;
`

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

function initialContents(type?: string | null) {
  if (type === 'video') return '결석 일자: <br/>결석 사유: '
  if (type === 'branch') return '결석 일자: <br/>보강 수업 수강 희망 지점: '
  return ''
}

interface EditorComponentProps {
  canWriteQna: boolean
  qnaTypes: string[]
  notices: SiteContent['notices']
  boards?: Board[]
  board_id?: number
}

const EditorComponent = ({
  canWriteQna,
  qnaTypes,
  notices,
  boards = [],
  board_id = 0,
}: EditorComponentProps) => {
  const [boardType, setBoardType] = useState(boards.length ? 0 : 1)

  // 이미지 서버
  const boardTypeHandler = (type: number) => {
    setBoardType(type)
  }

  // 글 작성 관련
  const [selectedBoard, setSelectedBoard] = useState(board_id) // 게시판
  const [title, setTitle] = useState<string>('') // 제목
  const makeupType = boards.find(board => board.board_id === selectedBoard)?.makeup_type
  const drafts = useRef(new Map<number, { contents: string; title: string; files: File[] }>())
  const [contents, setContents] = useState(() => initialContents(makeupType))

  const boardHandler = (e: any) => {
    setSelectedBoard(Number(e))
  }

  const titleHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value)
  }

  // 파일 업로드 관련
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  const handleRemoveFile = (index: number) => {
    // 선택 목록에서 파일 제거
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index))
  }

  const [qnaType, setQnaType] = useState(qnaTypes[0])
  const [qnaTarget, setQnaTarget] = useState('강의')

  const qnaTypeHandler = (type: string) => {
    setQnaType(type)
  }

  const qnaTargetHandler = (e: any) => {
    setQnaTarget(e)
  }

  const { handleSubmit, offButton, loginRequired, closeLogin } = usePostSubmit({
    title, contents, boardType, selectedBoard, qnaType, qnaTarget, selectedFiles, makeupType,
  })

  return (
    <>
      {loginRequired && <WriteSessionDialog onClose={closeLogin} />}
      <EditorHeaderConatier>
        <div role="group" aria-label={makeupType ? '신청 유형' : '게시판 종류'}
          className="flex h-[45px] w-max gap-4 mb-[10px]">
          {makeupType ? boards.map(board => (
            <Button key={board.board_id} type="button" disabled={offButton}
              aria-pressed={selectedBoard === board.board_id}
              variant={selectedBoard === board.board_id ? 'filled' : 'outlined'}
              onClick={() => {
                drafts.current.set(selectedBoard, { contents, title, files: selectedFiles })
                const draft = drafts.current.get(board.board_id)
                setTitle(draft?.title ?? '')
                setSelectedFiles(draft?.files ?? [])
                setSelectedBoard(board.board_id)
                setContents(draft?.contents ?? initialContents(board.makeup_type))
              }}>
              {board.makeup_type === 'video' ? '복습 영상' : '타 지점'}
            </Button>
          )) : (
            <>
              {boards.length > 0 && <Button variant={boardType === 0 ? 'filled' : 'outlined'} onClick={() => boardTypeHandler(0)}>
                일반
              </Button>}
              {canWriteQna && <Button variant={boardType === 1 ? 'filled' : 'outlined'} onClick={() => boardTypeHandler(1)}>
                질문
              </Button>}
            </>
          )}
        </div>
        {boardType === 1 && (
          <>
            <QnaNotice text={notices.qna} />
            {/* <EditorQnaNoticeContainer>
              질문 게시판 운영에 관한 공지
              <br />
              ① 질문 게시판은 강의, 교재, 평가원 기출에 한해서만 질문 받습니다.
              <br />
              → 그 외에는 질문을 하셔도 답변하지 않습니다.
              <br />
              → 강의와 교재를 정확하게 적시해주셔야 정확한 답변을 받으실 수
              있습니다.
              <br />② 예의를 지키지 않는 질문은 답변하지 않습니다.
              <br />③ 질문의 내용은 '정확'해야 합니다.
              <br />→ 추상적인 질문, 떼쓰는 식의 질문은 답변하기가 참
              어렵습니다.
              <br />→ 충분히 여러번 읽어 본 이후 질문을 해주시기 바랍니다.
              <br />④ 한 번 게시된 질문은 삭제할 수 없습니다.
              <br />→ 신중하게 질문해 주시기 바랍니다.
              <br />
            </EditorQnaNoticeContainer> */}
            <div className="mb-2.5 flex flex-wrap gap-2">
              {qnaTypes.map(type => (
                <Button key={type} variant={qnaType === type ? 'filled' : 'outlined'} onClick={() => qnaTypeHandler(type)}>
                  {type}
                </Button>
              ))}
            </div>
          </>
        )}
        {makeupType && (
          <AbsenceNotice notices={notices} video={makeupType === 'video'} showDetails />
        )}
        <EditorHeaderSelectorContainer>
          {boardType === 0 && !makeupType && (
            <Select
              value={selectedBoard.toString()}
              onChange={boardHandler}
              size="lg"
              label="게시판 선택"
            >
              {boards.map((board, idx) => (
                <Option key={idx} value={board.board_id.toString()}>
                  {board.board_name}
                </Option>
              ))}
            </Select>
          )}
          {boardType === 1 && (
            <>
              <Select
                value={qnaTarget}
                size="lg"
                label="질문사항"
                onChange={qnaTargetHandler}
              >
                {qnaTargets.map(({ value, label, editorLabel }) => (
                  <Option key={value} value={value}>{editorLabel ?? label}</Option>
                ))}
              </Select>

              {/* <Select size="lg" label="문항">
                <Option>Material Tailwind HTML</Option>
                <Option>Material Tailwind React</Option>
                <Option>Material Tailwind Vue</Option>
                <Option>Material Tailwind Angular</Option>
                <Option>Material Tailwind Svelte</Option>
              </Select> */}
            </>
          )}
        </EditorHeaderSelectorContainer>
        <Input
          onChange={titleHandler}
          value={title}
          size="lg"
          label="제목"
          crossOrigin={undefined}
        />
      </EditorHeaderConatier>
      <StyledVideo>
        <QuillNoSSRWrapper
          style={{ height: '600px' }}
          scope={boardType === 1 ? 'qna' : String(selectedBoard)}
          value={contents}
          onChange={setContents}
          theme="snow"
          placeholder="내용을 입력해주세요."
        />
      </StyledVideo>
      {boardType === 0 && (
        <>
          <AttachmentPicker setSelectedFiles={setSelectedFiles} />

          <div className="my-[20px]">
            <div className="mb-[10px] text-lg font-bold">첨부파일</div>

            {selectedFiles.map((file, index) => (
              <div key={index} className="flex items-center mb-[5px]">
                <div>{file.name}</div>
                {/* <button> */}
                <svg
                  style={{ marginLeft: '10px', cursor: 'pointer' }}
                  onClick={() => handleRemoveFile(index)}
                  width={20}
                  height={20}
                  clip-rule="evenodd"
                  fill-rule="evenodd"
                  stroke-linejoin="round"
                  stroke-miterlimit="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="m12 10.93 5.719-5.72c.146-.146.339-.219.531-.219.404 0 .75.324.75.749 0 .193-.073.385-.219.532l-5.72 5.719 5.719 5.719c.147.147.22.339.22.531 0 .427-.349.75-.75.75-.192 0-.385-.073-.531-.219l-5.719-5.719-5.719 5.719c-.146.146-.339.219-.531.219-.401 0-.75-.323-.75-.75 0-.192.073-.384.22-.531l5.719-5.719-5.72-5.719c-.146-.147-.219-.339-.219-.532 0-.425.346-.749.75-.749.192 0 .385.073.531.219z" />
                </svg>

                {/* </button> */}
              </div>
            ))}
          </div>
        </>
      )}
      <Button
        onClick={handleSubmit}
        color="blue-gray"
        size="lg"
        variant="outlined"
        fullWidth
        disabled={offButton}
      >
        {makeupType ? '신청하기' : '제출하기'}
      </Button>
    </>
  )
}

export default EditorComponent

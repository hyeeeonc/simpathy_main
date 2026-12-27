'use client'

import { qnaTargets } from '@/services/board/qnaFilters'
import { usePostSubmit } from './usePostSubmit'
import { WriteSessionDialog } from '@/containers/auth/WriteSessionDialog'
import { AttachmentPicker, StyledVideo, EditorHeaderConatier, EditorHeaderSelectorContainer } from './PostFields'
import QuillNoSSRWrapper from './WysiwygEditor'
import { useState } from 'react'
import {
  Input,
  Select,
  Option,
  Button,
  ButtonGroup,
} from '@material-tailwind/react'
import { Board } from '@/types/board'
import QnaNotice from '../post/QnaNotice'

interface UpdateEditorComponentProps {
  qnaTypes: string[]
  qnaNotice: string
  boards?: Board[]
  board_id?: number
  post?: any
  board_type?: number
}

const UpdateEditorComponent = ({
  qnaTypes,
  qnaNotice,
  boards = [],
  board_id = 0,
  post = {},
  board_type = 0,
}: UpdateEditorComponentProps) => {
  const boardType = board_type
  const makeupType = boards.find(board => board.board_id === board_id)?.makeup_type

  const [selectedBoard, setSelectedBoard] = useState<number>(board_id || post.board_id) // 게시판
  const [title, setTitle] = useState<string>(post.post_title) // 제목
  const [contents, setContents] = useState(post.post_contents) // 내용

  const boardHandler = (e: any) => {
    setSelectedBoard(Number(e))
  }

  const titleHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value)
  }

  // 파일 업로드 관련
  const [beforeFiles, setBeforeFiles] = useState<{ file_id: number; file_name: string }[]>(post.files ?? [])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [deleteFiles, setDeleteFiles] = useState<number[]>([])

  const handleRemoveBeforeFile = (index: number) => {
    setDeleteFiles(prevFiles => [...prevFiles, beforeFiles[index].file_id])
    setBeforeFiles(prevFiles => prevFiles.filter((_, i) => i !== index))
  }

  const handleRemoveFile = (index: number) => {
    // 선택 목록에서 파일 제거
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index))
  }

  const [qnaType, setQnaType] = useState(post.post_qnatype ?? qnaTypes[0])
  const availableQnaTypes = boardType === 1 && !qnaTypes.includes(post.post_qnatype)
    ? [post.post_qnatype, ...qnaTypes]
    : qnaTypes
  const [qnaTarget, setQnaTarget] = useState(post.post_qnatarget || '강의')

  const qnaTypeHandler = (type: string) => {
    setQnaType(type)
  }

  const qnaTargetHandler = (e: any) => {
    setQnaTarget(e)
  }

  const { handleSubmit, offButton, loginRequired, closeLogin } = usePostSubmit({
    title, contents, boardType, selectedBoard, qnaType, qnaTarget, selectedFiles, makeupType,
    postId: post.post_id, deleteFiles,
  })

  return (
    <>
      {loginRequired && <WriteSessionDialog onClose={closeLogin} />}
      <EditorHeaderConatier>
        <div className="flex h-[45px] w-max gap-4 mb-[10px]">
          <Button variant={boardType === 0 ? 'filled' : 'outlined'}>
            {makeupType ? (makeupType === 'video' ? '복습 영상 신청' : '타 지점 보강 신청') : boardType === 0 ? '일반' : '질문'}
          </Button>
        </div>
        {boardType === 1 && (
          <>
            <QnaNotice text={qnaNotice} />
            <div className="mb-2.5 flex flex-wrap gap-2">
              {availableQnaTypes.map(type => (
                <Button key={type} variant={qnaType === type ? 'filled' : 'outlined'} onClick={() => qnaTypeHandler(type)}>
                  {type}
                </Button>
              ))}
            </div>
          </>
        )}
        <EditorHeaderSelectorContainer>
          {boardType === 0 && !makeupType && (
            <Select
              value={board_id.toString()}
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
            
            {beforeFiles.map((file, index) => (
              <div key={index} className="flex items-center mb-[5px]">
                <div>{file.file_name}</div>
                
                <svg
                  style={{ marginLeft: '10px', cursor: 'pointer' }}
                  onClick={() => handleRemoveBeforeFile(index)}
                  width={20}
                  height={20}
                  clipRule="evenodd"
                  fillRule="evenodd"
                  strokeLinejoin="round"
                  strokeMiterlimit="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="m12 10.93 5.719-5.72c.146-.146.339-.219.531-.219.404 0 .75.324.75.749 0 .193-.073.385-.219.532l-5.72 5.719 5.719 5.719c.147.147.22.339.22.531 0 .427-.349.75-.75.75-.192 0-.385-.073-.531-.219l-5.719-5.719-5.719 5.719c-.146.146-.339.219-.531.219-.401 0-.75-.323-.75-.75 0-.192.073-.384.22-.531l5.719-5.719-5.72-5.719c-.146-.147-.219-.339-.219-.532 0-.425.346-.749.75-.749.192 0 .385.073.531.219z" />
                </svg>

                
              </div>
            ))}
            

            {selectedFiles.map((file, index) => (
              <div key={index} className="flex items-center mb-[5px]">
                <div>{file.name}</div>
                
                <svg
                  style={{ marginLeft: '10px', cursor: 'pointer' }}
                  onClick={() => handleRemoveFile(index)}
                  width={20}
                  height={20}
                  clipRule="evenodd"
                  fillRule="evenodd"
                  strokeLinejoin="round"
                  strokeMiterlimit="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="m12 10.93 5.719-5.72c.146-.146.339-.219.531-.219.404 0 .75.324.75.749 0 .193-.073.385-.219.532l-5.72 5.719 5.719 5.719c.147.147.22.339.22.531 0 .427-.349.75-.75.75-.192 0-.385-.073-.531-.219l-5.719-5.719-5.719 5.719c-.146.146-.339.219-.531.219-.401 0-.75-.323-.75-.75 0-.192.073-.384.22-.531l5.719-5.719-5.72-5.719c-.146-.147-.219-.339-.219-.532 0-.425.346-.749.75-.749.192 0 .385.073.531.219z" />
                </svg>

                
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
        제출하기
      </Button>
    </>
  )
}

export default UpdateEditorComponent

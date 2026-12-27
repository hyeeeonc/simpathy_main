'use client'

import { useState } from 'react'
import styled from 'styled-components'

export function postForm(fields: object, files: File[], deleteIds: number[] = []) {
  const body = new FormData()
  body.set('payload', JSON.stringify({ ...fields, deleteIds }))
  for (const file of files) body.append('files', file)
  return body
}

export const StyledVideo = styled.div`
  margin-bottom: 60px;

  .quill {
    box-sizing: border-box;
    .ql-toolbar {
      border: 1px solid rgb(176 190 197);
      border-radius: 8px;
    }
    .ql-container {
      padding: 10px;
      border: 1px solid rgb(176 190 197);
      border-radius: 8px;
    }
  }

  iframe {
    width: 100%;
    height: calc(1068px / 16 * 9);
  }

  @media (max-width: 1159px) {
    iframe {
      height: calc((100vw - 93px) * 9 / 16);
    }
  }

  @media (max-width: 767px) {
    margin-bottom: 80px;
    iframe {
      height: calc((100vw - 73px) * 9 / 16);
    }
  }
`

export const EditorHeaderConatier = styled.div`
  margin-bottom: 20px;
`
export const EditorHeaderSelectorContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  gap: 10px;

  @media (max-width: 767px) {
    flex-direction: column;
  }
`

export const AttachmentPicker = ({
  setSelectedFiles,
}: {
  setSelectedFiles: (value: File[] | ((prevValue: File[]) => File[])) => void
}) => {
  const [inputKey, setInputKey] = useState(0)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files

    if (files) {
      // FileList를 배열로 변환하여 기존 목록에 추가
      setSelectedFiles(prevFiles => [...prevFiles, ...Array.from(files)])
      // 선택된 파일들을 input에서 제거 (재선택을 위해)
      setInputKey(key => key + 1)
    }
  }

  // MyComponent 내에서 handleDroppedFiles 함수를 추가합니다.
  const handleDroppedFiles = (droppedFiles: FileList) => {
    // FileList를 배열로 변환하여 기존 목록에 추가
    setSelectedFiles(prevFiles => [...prevFiles, ...Array.from(droppedFiles)])
    // 선택된 파일들을 input에서 제거 (재선택을 위해)
    setInputKey(key => key + 1)
  }

  return (
    <>
      <div
        className="flex items-center justify-center w-full mb-10"
        onDragEnter={e => {
          e.preventDefault()
          // 드래그 진입 시 추가 스타일링 (필요시)
        }}
        onDragOver={e => {
          e.preventDefault()
          // 드래그 중일 때 추가 스타일링 (필요시)
        }}
        onDragLeave={e => {
          e.preventDefault()
          // 드래그 떠날 때 추가 스타일링 제거 (필요시)
        }}
        onDrop={e => {
          e.preventDefault()
          handleDroppedFiles(e.dataTransfer.files)
        }}
      >
        <label
          htmlFor="dropzone-file"
          className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <svg
              className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 20 16"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
              />
            </svg>
            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
              클릭하거나 파일을 끌어 놓으세요. 최대 10개, 합계 20MB<br />PDF, 한글, DOCX, PPTX, XLSX, ZIP, JPG, GIF, PNG
            </p>
          </div>
          <input
            key={inputKey}
            id="dropzone-file"
            type="file" multiple accept=".pdf,.hwp,.hwpx,.docx,.pptx,.xlsx,.zip,.jpg,.jpeg,.gif,.png"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>
    </>
  )
}

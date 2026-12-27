'use client'

import { formatSeoulDate } from '@/utils/date'
import Link from 'next/link'
import { Button, ButtonGroup } from '@material-tailwind/react'
import ReplyEditor from '../editor/ReplyEditor'
import { UserNoPw } from '@/types/auth'

import { Fragment } from 'react'
import {
  useReplyThread, ReplyListContainer, ReplyItemContainer, ReplyItemHeader, ReplyItemWriter, ReplyItemButtons, ReplyItemContent, ReplyFooterContainer, ReplyDate, ReplyCommentButton, SubReplyContainer
} from './ReplyThread'

const ReplyList = ({
  replies,
  post_id,
  user,
  readOnly = false,
}: {
  replies: any[]
  post_id: number
  user: any
  readOnly?: boolean
}) => {
  const { originReplies, children, openHandler, subReplyEditorOpenHandler, replyDeleteHandler } =
    useReplyThread(replies, '/api/reply/deleteReply')

  return (
    <ReplyListContainer>
      {originReplies.map(reply => {
        const formattedDate = formatSeoulDate(reply.reply_upload_time, true)

        const subReplies = children.get(reply.reply_id) ?? []

        return (
          <Fragment key={reply.reply_id}>
            <ReplyItemContainer key={reply.reply_id}>
              <ReplyItemHeader>
                <Link href={`/board?searchType=writer&search=${encodeURIComponent(reply.user_id)}`}>
                  <ReplyItemWriter>{reply.user_id}</ReplyItemWriter>
                </Link>
                <ReplyItemButtons>
                  {!readOnly && (user.user_id === reply.user_id || user.grade_id === 1) && (
                    <Button
                      onClick={() => {
                        replyDeleteHandler(reply.reply_id)
                      }}
                      size="sm"
                      variant="text"
                    >
                      삭제
                    </Button>
                  )}
                </ReplyItemButtons>
              </ReplyItemHeader>
              <ReplyItemContent>{reply.reply_content}</ReplyItemContent>
              <ReplyFooterContainer>
                <ReplyDate>{formattedDate}</ReplyDate>
                {!readOnly && <ReplyCommentButton
                  onClick={() => {
                    subReplyEditorOpenHandler(reply.reply_id)
                  }}
                >
                  답글쓰기
                </ReplyCommentButton>}
              </ReplyFooterContainer>
            </ReplyItemContainer>

            {subReplies.length !== 0 && (
              <SubReplyContainer>
                {subReplies.map(subreply => {
                  const formattedDate = formatSeoulDate(subreply.reply_upload_time, true)

                  return (
                    <Fragment key={subreply.reply_id}>
                      <ReplyItemContainer key={subreply.reply_id}>
                        <ReplyItemHeader>
                          <Link
                            href={`/board?searchType=writer&search=${encodeURIComponent(subreply.user_id)}`}
                          >
                            <ReplyItemWriter>
                              {subreply.user_id}
                            </ReplyItemWriter>
                          </Link>
                          <ReplyItemButtons>
                            {!readOnly && (user.user_id === subreply.user_id ||
                              user.grade_id === 1) && (
                              <Button
                                onClick={() => {
                                  replyDeleteHandler(subreply.reply_id)
                                }}
                                size="sm"
                                variant="text"
                              >
                                삭제
                              </Button>
                            )}
                          </ReplyItemButtons>
                        </ReplyItemHeader>
                        <ReplyItemContent>
                          {subreply.reply_content}
                        </ReplyItemContent>
                        <ReplyFooterContainer>
                          <ReplyDate>{formattedDate}</ReplyDate>
                        </ReplyFooterContainer>
                      </ReplyItemContainer>
                    </Fragment>
                  )
                })}
              </SubReplyContainer>
            )}

            {!readOnly && openHandler === reply.reply_id &&
              <ReplyEditor post_id={post_id} origin_id={reply.reply_id} />}
          </Fragment>
        )
      })}
    </ReplyListContainer>
  )
}

export default ReplyList

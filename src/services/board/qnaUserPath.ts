export function qnaUserPath(list: 'user' | 'reply', userId: string) {
  return `/board/qna/${list}/${encodeURIComponent(userId)}`
}

// Only dynamic path segments need decoding. Search parameters are already decoded.
export function readQnaUserId(segment: string) {
  try {
    const id = decodeURIComponent(segment)
    return id || null
  } catch {
    return null
  }
}

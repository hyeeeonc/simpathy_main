const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

function load(file, deps = {}) {
  const source = readFileSync(path.resolve(__dirname, '../../src', file), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  })
  const exports = {}
  require('node:vm').runInNewContext(outputText, {
    exports, require: key => key === 'react/jsx-runtime' ? require(key) : deps[key] ?? {},
  })
  return exports
}
const paths = load('services/board/qnaUserPath.ts')
test('한글, 공백, 더하기, 퍼센트가 들어간 회원 아이디를 주소에서 정확히 한 번 복원한다', () => {
  for (const kind of ['user', 'reply']) {
    for (const id of ['한글 팀장', '학생A', 'A+B', 'a%20b', '이름#1?2', '100%']) {
      const url = paths.qnaUserPath(kind, id)
      assert.equal(url, '/board/qna/' + kind + '/' + encodeURIComponent(id))
      assert.equal(paths.readQnaUserId(url.split('/').pop()), id)
    }
  }
  for (const bad of ['', '%', '%ED%95']) assert.equal(paths.readQnaUserId(bad), null)
})

for (const kind of ['user', 'reply']) {
  test(kind + ' 페이지는 학생 본인 아이디로 목록과 건수를 조회하며 다른 학생의 요청은 차단한다', async () => {
    const author = '검수 학생'
    const queries = []
    const model = {
      findMany: async ({ where }) => { queries.push(where); return [] },
      count: async ({ where }) => { queries.push(where); return 0 },
    }
    const grades = load('services/gradeLabels.ts')
    const archive = load('services/board/qnaArchive.ts', { '@/services/gradeLabels': grades })
    const { default: render } = load('app/board/qna/' + kind + '/[userid]/page.tsx', {
      '@/containers/board/QnaBoardTable': { default: () => null },
      '@/containers/board/QnaReplyTable': { default: () => null },
      '@/containers/board/BoardPagination': { default: () => null },
      '@/services/board/qnaUserPath': paths,
      '@/services/getCurrentUser': { default: async () => ({ grade_id: 3, user_id: author }) },
      '@/services/board/qnaAccess': { getQnaAccess: async () => ({ read: true }) },
      '@/services/board/qnaArchive': archive,
      '@/services/gradeLabels': grades,
      '@/services/board/qnaTypes': { getQnaFilterTypes: async () => [] },
      '@/services/board/qnaPagination': { getReplySearchConditions: () => ({}) },
      '@/services/board/replyCounts': { withReplyCounts: async () => [] },
      '@/services/board/pageNumber': { getPageNumber: () => 1 },
      '@/libs/prisma': { default: { qnareply: model, qnapost: model } },
      'next/navigation': { notFound: () => { throw Error('404') } },
    })
    const request = userid => render({ params: Promise.resolve({ userid }), searchParams: Promise.resolve({}) })
    await request(encodeURIComponent('다른 학생'))
    await assert.rejects(request('%ED'), /404/)
    assert.equal(queries.length, 0)
    await request(encodeURIComponent(author))
    assert.equal(queries.length, 2)
    for (const where of queries) {
      assert.match(JSON.stringify(where), /"user_id":"검수 학생"/)
      assert.match(JSON.stringify(where), /"is_archived":false/)
    }
  })
}

test('운영자와 조교 본인의 답변만 보관된 질문까지 조회하고 검색 필터도 같은 범위를 쓴다', () => {
  const { replyHistory } = load('services/board/qnaArchive.ts', {
    '@/services/gradeLabels': load('services/gradeLabels.ts'),
  })
  for (const grade_id of [1, 2, 3, 9]) {
    for (const author of ['본인', '타인']) {
      const { replies, filterQuestions } = replyHistory({ user_id: '본인', grade_id }, author)
      const include = grade_id <= 2 && author === '본인'
      assert.equal(replies.user_id, author)
      assert.equal(filterQuestions.qnareply.some.user_id, author)
      assert.equal(filterQuestions.is_archived, include ? undefined : false)
      if (include) assert.equal(replies.qnapost.isNot, null)
      else assert.equal(replies.qnapost.is_archived, false)
    }
  }
})

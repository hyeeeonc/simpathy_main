const { test } = require('node:test')
const assert = require('node:assert/strict')
const { safeHtml, cleanContents, validTitle } = require('../../src/services/richText.ts')
const { validPassword, allowLogin, accountVersion } = require('../../src/services/credentials.ts')

test('본문은 서식과 이미지, 허용한 영상만 유지한다', () => {
  const output = safeHtml('<p class="ql-align-center"><b>설명</b><img src="/api/editor/images?name=sample.png"></p><iframe src="https://www.youtube.com/embed/sample"></iframe>')
  assert.match(output, /ql-align-center/)
  assert.match(output, /<b>설명<\/b>/)
  assert.match(output, /\/api\/editor\/images/)
  assert.match(output, /youtube\.com/)
})

test('저장 전과 기존 자료 표시 시 실행 가능한 태그와 속성을 제외한다', () => {
  const output = safeHtml('<script>invalid()</script><p onclick="invalid()">유지</p><iframe src="https://other.invalid/test"></iframe><object>내용</object>')
  assert.match(output, /유지/)
  assert.doesNotMatch(output, /<script|onclick|invalid|<iframe|<object/)
  assert.equal(safeHtml(output), output)
})

test('빈 서식만 남은 글과 DB 바이트 제한을 넘은 글을 거절한다', () => {
  for (const value of [undefined, null, {}, '<p><br></p>', '<p>&nbsp;</p>', '가'.repeat(21846)]) {
    assert.equal(cleanContents(value), null)
  }
  assert.equal(cleanContents('가'.repeat(21845)).length, 21845)
  assert.equal(validTitle(' 가 '), true)
  assert.equal(validTitle(' '), false)
  assert.equal(validTitle('1'.repeat(101)), false)
})

test('새 비밀번호의 최소 길이와 bcrypt 바이트 제한을 모두 검사한다', () => {
  assert(!validPassword('        '))
  assert(!validPassword('1234567'))
  assert(validPassword('가'.repeat(24)))
  assert(!validPassword('가'.repeat(25)))
})

test('동일 계정의 분당 로그인 요청을 제한하고 시간이 지나면 풀어 준다', () => {
  for (let i = 0; i < 10; i++) assert(allowLogin('학생A', i))
  assert(!allowLogin('학생a ', 500))
  assert(allowLogin('학생B', 500))
  assert(allowLogin('학생A', 60000))
})

test('비밀번호를 변경하거나 같은 아이디를 새로 발급하면 세션 버전이 바뀐다', () => {
  const old = process.env.NEXTAUTH_SECRET
  try {
    process.env.NEXTAUTH_SECRET = 'fixture-test-only'
    assert.equal(accountVersion('first'), accountVersion('first'))
    assert.notEqual(accountVersion('first'), accountVersion('second'))
  } finally {
    if (old === undefined) delete process.env.NEXTAUTH_SECRET
    else process.env.NEXTAUTH_SECRET = old
  }
})

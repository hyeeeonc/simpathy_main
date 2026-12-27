const assert = require('node:assert/strict')
const { test } = require('node:test')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const ts = require('typescript')
function load(name, env) {
  const source = readFileSync(resolve(__dirname, '../../src/services', name + '.ts'), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  require('node:vm').runInNewContext(outputText, {
    process: { env }, Buffer, exports,
    require: key => key === './gradeLabels' ? load('gradeLabels', env) : require(key),
  })
  return exports
}
test('점검 중 운영진과 명시한 학생만 허용하고 코드가 빠지면 모두의 로그인을 거절한다', () => {
  const env = { MAINTENANCE_MODE: 'true', MAINTENANCE_STUDENTS: '검수1, 검수2' }
  const { maintenanceAccess, validReviewCode } = load('maintenance', env)
  const allowed = (grade_id, user_id) => maintenanceAccess({ grade_id, user_id })
  assert.ok(allowed(1, '운영자') && allowed(2, '조교') && allowed(3, '검수2'))
  assert.ok(!allowed(3, '검수') && !allowed(7, '일반') && !allowed(1, '(알 수 없음)'))
  assert.ok(!validReviewCode('') && !validReviewCode(undefined))
  env.MAINTENANCE_CODE = 'abcdefghijklmnopqrst'
  assert.ok(!validReviewCode('가'.repeat(20)) && !validReviewCode('b'.repeat(20)))
  assert.ok(validReviewCode(env.MAINTENANCE_CODE))
  env.MAINTENANCE_MODE = 'false'
  assert.ok(validReviewCode(undefined) && allowed(3, '일반'))
})
test('정상 서비스와 점검 모드 사이 또는 검수 코드 변경 후에 기존 세션을 재사용하지 않는다', () => {
  const env = { NEXTAUTH_SECRET: 'test', MAINTENANCE_MODE: 'false' }
  const { accountVersion } = load('credentials', env)
  const normal = accountVersion('hash')
  env.MAINTENANCE_MODE = 'true'
  env.MAINTENANCE_CODE = 'one'
  const first = accountVersion('hash')
  env.MAINTENANCE_CODE = 'two'
  assert.notEqual(first, normal)
  assert.notEqual(first, accountVersion('hash'))
})

test('비로그인 페이지는 원본 공지를 HTML로 표시하고 API는 401로 응답한다', async () => {
  const source = readFileSync(resolve(__dirname, '../../src/proxy.ts'), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  class ResponseStub extends Response {
    static next() { return 'next' }
  }
  const exports = {}
  const modules = {
    'next-auth/jwt': { getToken: async () => null },
    'next/server': { NextResponse: ResponseStub },
    '@/services/maintenance': { inMaintenance: () => true },
    '@/services/credentials': {},
    '@/libs/prisma': {},
  }
  require('node:vm').runInNewContext(outputText, { exports, require: key => modules[key] })
  const get = pathname => exports.default({ nextUrl: { pathname }, method: 'GET' })
  for (const path of ['/', '/board/qna', '/admin/user', '/mypage', '/editor']) {
    const response = await get(path)
    assert.match(response.headers.get('content-type'), /^text\/html/)
    assert.equal(response.headers.get('x-accel-redirect'), '/_maintenance.html')
    assert.match(response.headers.get('cache-control'), /no-store/)
  }
  assert.equal((await get('/api/user/getUserAll')).status, 401)
  assert.equal(await get('/signin'), 'next')
  assert.equal(await get('/api/auth/csrf'), 'next')
})

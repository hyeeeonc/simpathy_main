const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { test } = require('node:test')
const ts = require('typescript')

const routes = [
  ['getUserAll', 'GET', undefined],
  ['signup', 'POST', {
    user_id: 'test-user', user_pw: 'test-password', user_name: 'Test',
    user_phone: '01000000000', user_parent_phone: '01011111111',
    grade_id: 6, branch_id: 1,
  }],
  ['updateUser', 'PUT', {
    user_id: 'test-user', user_name: 'Updated', user_phone: '01000000000',
    user_parent_phone: '01011111111', grade_id: 6, branch_id: 1,
  }],
  ['updateUserAll', 'PUT', { user_ids: ['test-user'], grade_id: 6, branch_id: 1 }],
]

// 실제 세션·DB·AWS에 연결하지 않고 라우트의 접근 제어를 검증합니다.
function loadRoute(name, currentUser) {
  const calls = []
  const user = {
    user_id: 'test-user', user_pw: 'password-hash-must-not-leak',
    user_name: 'Test', user_phone: null, user_parent_phone: null,
    grade_id: 6, branch_id: 1,
  }
  const prisma = { user: {
    findMany: async options => {
      calls.push(['findMany', options])
      const selected = options?.select
        ? Object.fromEntries(Object.entries(user).filter(([key]) => options.select[key]))
        : user
      return [selected]
    },
    create: async options => { calls.push(['create', options]); return { ...user, ...options.data } },
    update: async options => { calls.push(['update', options]); return { ...user, ...options.data } },
    updateMany: async options => { calls.push(['updateMany', options]); return { count: 1 } },
  } }
  const filename = path.resolve(__dirname, '../../src/app/api/user', name, 'route.ts')
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText
  const module = { exports: {} }
  const sandbox = {
    module, exports: module.exports, Response, Request, Buffer,
    require(specifier) {
      if (specifier === '@/services/getCurrentUser') return { __esModule: true, default: async () => currentUser }
      if (specifier === '@/libs/prisma') return { __esModule: true, default: prisma }
      if (specifier === 'bcrypt') return { hash: async () => 'test-password-hash' }
      throw new Error(`Unexpected dependency: ${specifier}`)
    },
  }
  vm.runInNewContext(code, sandbox, { filename })
  return { handlers: module.exports, calls }
}

function request(method, body) {
  return new Request('http://localhost/api/user/test', {
    method, ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }),
  })
}

for (const [name, method, body] of routes) {
  test(`${name}: 비로그인 요청은 DB 작업 전에 401`, async () => {
    const { handlers, calls } = loadRoute(name, null)
    const response = await handlers[method](request(method, body))
    assert.equal(response.status, 401)
    assert.equal(calls.length, 0)
  })

  test(`${name}: 관리자 이외의 등급은 DB 작업 전에 403`, async () => {
    for (const grade_id of [0, -1, 3, 4, 5, 6, undefined]) {
      const { handlers, calls } = loadRoute(name, { user_id: 'student', grade_id })
      const response = await handlers[method](request(method, body))
      assert.equal(response.status, 403)
      assert.equal(calls.length, 0)
    }
  })

  test(`${name}: 기존 관리자 등급 1·2의 작업은 허용`, async () => {
    for (const grade_id of [1, 2]) {
      const { handlers, calls } = loadRoute(name, { user_id: 'admin', grade_id })
      const response = await handlers[method](request(method, body))
      assert.equal(response.status, 200)
      assert.equal(calls.length, 1)
      if (name === 'getUserAll' || name === 'signup') {
        const users = await response.json()
        assert.equal('user_pw' in (Array.isArray(users) ? users[0] : users), false)
      }
      if (name === 'getUserAll') {
        assert.equal(calls[0][1], undefined)
      }
      if (name === 'updateUserAll') {
        assert.equal(calls[0][1].data.grade_id, body.grade_id)
        assert.equal(calls[0][1].data.branch_id, body.branch_id)
      }
    }
  })
}

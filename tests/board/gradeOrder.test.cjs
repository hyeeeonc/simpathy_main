const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const vm = require('node:vm')
const ts = require('typescript')

function load(file, dependencies) {
  const filename = path.resolve(__dirname, '../../src', file)
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  vm.runInNewContext(outputText, { exports, Response, require: key => dependencies[key] }, { filename })
  return exports
}

const policy = load('services/board/qnaAccess.ts', {})
const boards = [
  { board_name: '일반', board_read_auth: 5, board_write_auth: 9, makeup_type: null },
  { board_name: '복습 영상', board_read_auth: 5, board_write_auth: 9, makeup_type: 'video' },
  { board_name: '타 지점', board_read_auth: 5, board_write_auth: 9, makeup_type: 'branch' },
  { board_name: '동일 기준', board_read_auth: 5, board_write_auth: 5, makeup_type: null },
]

async function move(id, neighborId, rows, qna) {
  // 등급 번호와 순위가 다르고 순번 중간에 빈자리가 있는 경우
  const updates = []
  const tx = {
    grade: {
      findMany: async () => [{ grade_id: 9, grade_order: 4 }, { grade_id: 5, grade_order: 7 }],
      update: async ({ where, data }) => updates.push([where.grade_id, data.grade_order]),
    },
    board: {
      findMany: async ({ where }) => rows.filter(row =>
        Object.entries(where).every(([field, value]) => row[field] === value)),
    },
    site_setting: { findUnique: async () => qna && { value: qna } },
  }
  const { PUT } = load('app/api/admin/grades/route.ts', {
    '@/services/board/qnaAccess': policy,
    '@/services/gradeLabels': require('../../src/services/gradeLabels.ts'),
    '@/services/getCurrentUser': { default: async () => ({ grade_id: 1 }) },
    '@/libs/prisma': { default: { $transaction: fn => fn(tx) } },
    '@prisma/client': require('@prisma/client'),
  })
  const response = await PUT({ json: async () => ({ id, neighborId }) })
  return { status: response.status, message: (await response.json()).message, updates }
}

test('위·아래 어느 쪽에서 이동해도 충돌하는 모든 게시판을 알리고 저장하지 않는다', async () => {
  for (const [id, neighbor] of [[9, 5], [5, 9]]) {
    const result = await move(id, neighbor, boards, { read: 5, write: 9 })
    assert.equal(result.status, 409)
    assert.deepEqual(result.updates, [])
    for (const name of ['일반', '복습 영상', '타 지점', '질문 게시판']) assert.ok(result.message.includes(name))
    assert.ok(!result.message.includes('동일 기준'))
  }
})

test('질문 게시판 또는 보강 신청만 충돌하는 경우에도 변경을 막는다', async () => {
  for (const result of [await move(9, 5, [], { read: 5, write: 9 }), await move(9, 5, [boards[1]], null)]) {
    assert.equal(result.status, 409)
    assert.deepEqual(result.updates, [])
  }
})

test('읽기와 쓰기가 같은 등급이거나 한쪽 기준만 이동하면 순서 변경을 허용한다', async () => {
  const result = await move(9, 5, [boards[3], { board_read_auth: 5, board_write_auth: 1 }], { read: 9, write: 9 })
  assert.equal(result.status, 200)
  assert.deepEqual(result.updates, [[9, 7], [5, 4]])
})

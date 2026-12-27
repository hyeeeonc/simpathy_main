const assert = require('node:assert/strict')
const { test } = require('node:test')
const { moveBoard, normalizeBoardOrder } = require('../../src/services/board/boardOrder.ts')

// 실제 DB를 건드리지 않고 중복 순번과 보강 게시판이 섞인 대분류를 재현한다.
function fixture() {
  const rows = [
    [10, 2, 0], [2, 2, 0], [24, 2, 1],
    [20, 5, 0], [14, 5, 1, 'video'], [19, 5, 2, 'branch'], [29, 5, 3],
  ].map(([board_id, category_id, board_order, makeup_type = null]) => ({
    board_id, category_id, board_order, makeup_type,
  }))

  const board = {
    async findUnique({ where }) {
      return rows.find(row => row.board_id === where.board_id && row.makeup_type === where.AND.makeup_type)
    },
    async findMany({ where, orderBy }) {
      assert.deepEqual(orderBy, [{ board_order: 'asc' }, { board_id: 'asc' }])
      return rows.filter(row => row.category_id === where.category_id && row.makeup_type === where.makeup_type)
        .sort((a, b) => a.board_order - b.board_order || a.board_id - b.board_id)
    },
    async update({ where, data }) {
      const row = rows.find(item => item.board_id === where.board_id)
      assert.equal(row.makeup_type, null)
      row.board_order = data.board_order
    },
  }
  const positions = id => rows.filter(row => row.category_id === id && !row.makeup_type)
    .sort((a, b) => a.board_order - b.board_order)
    .map(row => [row.board_id, row.board_order])
  return { tx: { board }, positions }
}

test('순번이 0, 0, 1이면 첫 번째와 두 번째만 맞바꾸고 순번을 다시 매긴다', async () => {
  const { tx, positions } = fixture()
  assert.equal(await moveBoard(tx, 2, 1, 10), 200)
  assert.deepEqual(positions(2), [[10, 0], [2, 1], [24, 2]])
  assert.equal(await moveBoard(tx, 2, -1, 10), 200)
  assert.deepEqual(positions(2), [[2, 0], [10, 1], [24, 2]])
})

test('중간에 보강 게시판이 있어도 바로 옆 일반 게시판과 교환한다', async () => {
  const { tx, positions } = fixture()
  assert.equal(await moveBoard(tx, 29, -1, 20), 200)
  assert.deepEqual(positions(5), [[29, 0], [20, 1]])
  assert.equal(await moveBoard(tx, 14, -1), 404)
})

test('양 끝을 넘거나 화면의 이웃이 달라진 요청은 순서를 바꾸지 않는다', async () => {
  const { tx, positions } = fixture()
  const before = positions(2)
  assert.equal(await moveBoard(tx, 2, -1), 409)
  assert.equal(await moveBoard(tx, 24, 1), 409)
  assert.equal(await moveBoard(tx, 2, 1, 24), 409)
  assert.deepEqual(positions(2), before)
})

test('맨 뒤에 추가할 순번은 정리한 일반 게시판 수와 같다', async () => {
  const { tx, positions } = fixture()
  assert.equal(await normalizeBoardOrder(tx, 6), 0)
  assert.equal(await normalizeBoardOrder(tx, 5), 2)
  assert.deepEqual(positions(5), [[20, 0], [29, 1]])
  assert.equal(await normalizeBoardOrder(tx, 2), 3)
  assert.deepEqual(positions(2), [[2, 0], [10, 1], [24, 2]])
})

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { transpileModule, ModuleKind, JsxEmit, ScriptTarget } = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

test('로그인 폼은 자바스크립트가 준비되기 전 입력·제출을 차단하며 기본 GET을 쓰지 않는다', () => {
  const source = readFileSync(resolve(__dirname, '../../src/containers/auth/SignInForm.tsx'), 'utf8')
  const { outputText } = transpileModule(source, { compilerOptions: {
    jsx: JsxEmit.ReactJSX, module: ModuleKind.CommonJS, target: ScriptTarget.ES2022,
  } })
  const exports = {}
  require('node:vm').runInNewContext(outputText, { exports, require })
  const html = renderToStaticMarkup(React.createElement(exports.default))
  assert.match(html, /<form\b[^>]*method="post"/i)
  const controls = html.match(/<(?:input|button)\b[^>]*>/g)
  assert.equal(controls.length, 3)
  for (const control of controls) assert.match(control, / disabled=/)
})

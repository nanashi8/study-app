// つづりが似た語の欄の見出しを「派生語等確認」にしたことの確かめ（依頼台帳 requests/2026-12-11-lookalike-title-derived.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const OLD = ['つづりが似た語は同じ語源', '綴りが似た語は同じ語源']

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

// 2026-12-15 の依頼（requests/2026-12-15-lookalike-origin-summary.json）で、見出しは「語源解説」に変えた。
test('欄を出す部品の全2か所の見出しが「語源解説」', () => {
  const source = readFileSync('src/components/LookalikeOrigins.jsx', 'utf8')
  assert.equal(source.match(/title="語源解説"/g)?.length, 2)
  assert.equal(source.match(/title="派生語等確認"/g)?.length, undefined)
})

test('src の全ファイルに古い見出しが残っていない', () => {
  const left = files('src').filter((path) => /\.(jsx?|json)$/.test(path))
    .filter((path) => OLD.some((text) => readFileSync(path, 'utf8').includes(text)))
  assert.deepEqual(left, [])
})

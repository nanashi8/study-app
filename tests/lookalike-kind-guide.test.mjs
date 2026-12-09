// 「つづりが似た語は同じ語源？」の欄の説明文を消したことの確かめ（依頼台帳 requests/2026-12-09-lookalike-kind-guide.json）。
// 2026-12-09、利用者「この説明は不要」。同じ語源・遠い親戚・別の語源の言葉の説明（KIND_GUIDE）を、単語カードの欄と
// 語根カードの似た形の語の欄の2か所から消した。src のどこにも同じ説明が戻らないことを止める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const walk = (dir) => readdirSync(join(ROOT, dir)).flatMap((name) => {
  const path = join(dir, name)
  return statSync(join(ROOT, path)).isDirectory() ? walk(path) : [path]
})

test('同じ語源・遠い親戚・別の語源の説明文は、src のどこにも出さない', () => {
  const found = walk('src')
    .filter((path) => /\.(js|jsx)$/.test(path))
    .filter((path) => /同じ語源＝|遠い親戚＝|別の語源＝|KIND_GUIDE/.test(readFileSync(join(ROOT, path), 'utf8')))
  assert.deepEqual(found, [])
})

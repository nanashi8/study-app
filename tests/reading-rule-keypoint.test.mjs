import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { READING_RULES } from '../src/data/reading-rules.js'

// requests/2026-12-05-reading-rule-keypoint.json：英語の長文読解のルールの合図の欄（signal）は「キーポイント」と見出しを付け、
// 中身は本文や設問の中で見る語・場所を並べたものにする（読み手の感じ方を目印にしない）。

const root = new URL('..', import.meta.url).pathname
const sourceFiles = (dir) => readdirSync(join(root, dir), { recursive: true })
  .filter((name) => /\.(?:jsx?|mjs)$/.test(name))
  .map((name) => join(dir, name))

test('合図の欄を出す部品は、見出しをキーポイントにして合図と書かない', () => {
  const files = [...sourceFiles('src/components'), ...sourceFiles('src/screens')]
  const showing = files.filter((file) => /rule\.signal\b/.test(readFileSync(join(root, file), 'utf8')))
  assert.deepEqual(showing, ['src/components/ReadingRuleCard.jsx'])
  for (const file of showing) {
    const text = readFileSync(join(root, file), 'utf8')
    assert.doesNotMatch(text, /合図/, file)
    assert.equal((text.match(/キーポイント/g) || []).length, 2, `${file}：ふつうのカードとたたんだカードの2か所`)
  }
  const detail = readFileSync(join(root, 'src/components/ReadingSentenceDetail.jsx'), 'utf8')
  assert.doesNotMatch(detail, /合図/)
  assert.match(detail, /文中のキーポイントから選んだ/)
})

// 欄の名前を変えたので、ルールの使い方を説明する画面の文も「合図」と言わない（公開版のルールの画面で3か所残っていた）。
test('長文読解の画面・部品は、ルールの説明で合図と書かず、キーポイントと呼ぶ', () => {
  const files = [...sourceFiles('src/components'), ...sourceFiles('src/screens')]
    .filter((file) => /\/(?:Reading|BasicReading)[^/]*\.jsx$/.test(file))
  assert.ok(files.length >= 10, `長文読解の画面・部品 ${files.length} 本`)
  for (const file of files) assert.doesNotMatch(readFileSync(join(root, file), 'utf8'), /合図/, file)
  const expected = {
    'src/screens/ReadingRules.jsx': ['キーポイントから根拠まで読み解く', 'thatなどのキーポイントを見つけたら', 'そのキーポイントに合うルールで読み解く'],
    'src/screens/ReadingList.jsx': ['キーポイントを見つけ、三つの手順で読み解き'],
    'src/screens/BasicReading.jsx': ['全ルールのキーポイント・手順・図'],
  }
  for (const [file, phrases] of Object.entries(expected)) {
    const text = readFileSync(join(root, file), 'utf8')
    for (const phrase of phrases) assert.ok(text.includes(phrase), `${file}：${phrase}`)
  }
})

const SUBJECTIVE = /感じ|思え|気がする|気になる|分からない|わからない|見える|ひっくり返る/u

test('全30ルールのキーポイントは、見る語・場所を並べた文で、読み手の感じ方を目印にしない', () => {
  assert.equal(READING_RULES.length, 30)
  for (const rule of READING_RULES) {
    assert.equal(typeof rule.signal, 'string', rule.id)
    const items = rule.signal.split('、')
    for (const item of items) assert.ok(item.trim().length > 0, `${rule.id}：空の項目`)
    assert.doesNotMatch(rule.signal, SUBJECTIVE, rule.id)
    assert.doesNotMatch(rule.signal, /。$/u, `${rule.id}：文で終えず並べる`)
  }
})

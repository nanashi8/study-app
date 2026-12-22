// 長文の②語句の段で、押した語の真下に意味を出す（requests/2026-12-15-reading-words-inline-gloss.json）。
// 2026-12-15 利用者：長文の語句画面では、表示した単語の意味を、単語の5語短文単語確認のように、押したら意味が表示されるようにしなさい。
// ②語句の段を描くのは LayeredReadingText だけで、使う画面は5つ。画面の動き（真下に出る・残る・もう一度押しても消えない）は
// tests/reading-layered-views-swipe.test.mjs が代表の4画面を開いて確かめる。ここでは、5画面すべてがこの部品の②を通ることと、
// ②の段の語の並びが2通り（ふつうの英文・英作文の印つきの英文）とも開いた意味を受け取ることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(`${ROOT}${path}`, 'utf8')
const COMPONENT = 'src/components/LayeredReadingText.jsx'

const CONSUMERS = Object.freeze({
  'src/screens/Reader.jsx': '受験長文',
  'src/components/ExtendedReader.jsx': 'ロングリーディング',
  'src/screens/BasicReadingLesson.jsx': '基礎長文',
  'src/screens/LiteratureReader.jsx': '名作の英語',
  'src/components/WritingExamLayered.jsx': '英作文の問題文',
})

test('②語句の段を描く部品を使う画面は5つで、表にない画面はない', () => {
  const found = []
  for (const dir of ['src/screens', 'src/components']) {
    for (const name of readdirSync(`${ROOT}${dir}`)) {
      const path = `${dir}/${name}`
      if (path === COMPONENT || !/\.jsx?$/.test(name)) continue
      if (/<LayeredReadingText\b/.test(read(path))) found.push(path)
    }
  }
  assert.deepEqual(found.sort(), Object.keys(CONSUMERS).sort())
})

test('②の段の語の並びは2通りとも、開いた語の意味を受け取って語の真下に出す', () => {
  const source = read(COMPONENT)
  const wordsBranch = source.slice(source.indexOf("currentView === 'words' ? ("), source.indexOf('sentenceBlock(item, sentenceIndex === 0)'))
  assert.ok(wordsBranch.length > 0)
  assert.equal((wordsBranch.match(/<DisplayTapWords\b/g) ?? []).length, 1)
  assert.equal((wordsBranch.match(/<TapWords\b/g) ?? []).length, 1)
  assert.equal((wordsBranch.match(/glossFor=\{glossFor\(item\.index\)\}/g) ?? []).length, 2, '②の2つの並びに glossFor を渡す')
  // 英作文の印つきの英文も、印の中と外の語の並びへ glossFor を渡す。
  assert.match(source, /<TapWords key=\{key\} [^>]*glossFor=\{glossFor\}/)
  // 語の真下に意味（5語を含む英文の単語確認と同じ縦の並び）。開いた語は aria-expanded。
  // 熟語の語も1語と同じ縦の枠にし、下線から意味までの距離を1語とそろえる（requests/2026-12-17-reading-gloss-gap.json）。
  // 語を押す部品は、暗記の「10語を含む文章」と共通の TapWords.jsx（2026-12-22）。
  const parts = read('src/components/TapWords.jsx')
  assert.match(parts, /entry && 'inline-flex [^']*flex-col/)
  assert.match(parts, /data-reading-word-gloss/)
  assert.match(parts, /aria-expanded=\{glossFor \? Boolean\(entry\) : undefined\}/)
  // 開いた語をもう一度押しても閉じない（2026-12-16 利用者：非表示する必要はない。requests/2026-12-16-reading-words-retap-speech.json）。
  // 段を移っても閉じず、長文ごとに覚えて②へ戻ったときにそのまま出す
  // （2026-12-15 利用者：画面をスワイプして戻ると下線の表示状態がリセットされてしまう。requests/2026-12-15-article-not-gloss-swipe.json）。
  assert.doesNotMatch(source, /openedEntry/)
  assert.doesNotMatch(source, /setOpenedGlosses\(\{\}\)/)
  assert.match(source, /OPENED_GLOSSES\.set\(openedKey, next\)/)
})

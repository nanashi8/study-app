// 英語の長文を作るときのルール（requests/2026-12-11-reading-passage-display-rule.json）。
// 2026-12-11 利用者「長文のコンテンツを作成する時は、同様に文型や図形や下線等表示を追加するのでルール化しておきなさい」。
// 確認への回答：対象は英語の長文すべて（今後足す種類も）、6段すべて（①準備②語句③直訳④文型⑤和訳⑥問題）、
// つなぎの語の目印は新しい長文の全文を読んで記録を押す。
// 本数の固定値ではなく、長文の一覧から集めた全件で確かめる。手順はスキル reading-passage、決まりは docs/reading-passage-spec.md の9章。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { englishReadingSentences, englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { reviewProblems } from '../scripts/discourse-marker-review.mjs'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import { getLiteratureReadingQuestions } from '../src/data/literature-reading.js'
import { nestedRolePieces } from '../src/lib/nested-role-layout.js'
import { discourseMarks, discourseMarksForWords } from '../src/lib/discourse-markers.js'

const ROOT = new URL('..', import.meta.url).pathname
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const TEXTS = await englishReadingTextsWithAnalyses()

// 英語の長文を6段で読む画面と、その画面が読む長文の種類。新しい種類の長文の画面を足したら、
// scripts/lib/english-reading-sentences.mjs の集め方とここの両方に足す。
const READERS = {
  'src/screens/Reader.jsx': 'passage',
  'src/components/ExtendedReader.jsx': 'passage',
  'src/screens/BasicReadingLesson.jsx': 'basic',
  'src/screens/LiteratureReader.jsx': 'literature',
  // 英作文のテーマ別の問題文（①語句 ②直訳 ③文型 ④和訳 ⑤問題。requests/2026-12-13-writing-exam-layers.json）。
  // 段の本文は src/components/WritingExamLayered.jsx が LayeredReadingText に渡す。
  'src/screens/WritingPlay.jsx': 'writing',
}
// 段の本文の中身を別の部品が渡す画面（画面のファイルと、その部品のファイルの両方から props を探す）。
const READER_PARTS = { 'src/screens/WritingPlay.jsx': ['src/components/WritingExamLayered.jsx'] }

test('6段で読む画面はどれも、全件の集め方に入っている種類の長文を読み、6段すべてに中身を渡す', () => {
  const files = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.jsx?$/.test(name)) files.push(relative(ROOT, path))
    }
  }
  walk(join(ROOT, 'src'))
  // 現代文の本文（src/screens/GendaiLesson.jsx）も同じ段の部品で ①準備 ②本文 ③構造 ④問題 の4段を読むが、日本語の文章で、
  // 英語の長文の全件の集め方の外（現代文の4段は tests/gendai-steps.test.mjs が全23本で確かめる。requests/2026-12-18-gendai-reading-structure.json）。
  const NOT_ENGLISH = new Set(['src/screens/GendaiLesson.jsx'])
  const readers = files.filter((file) => file !== 'src/components/ReadingSteps.jsx' && !NOT_ENGLISH.has(file) && /<ReadingSteps\b/.test(read(file)))
  assert.deepEqual(readers.sort(), Object.keys(READERS).sort(), '6段の画面が増えた・減った：全件の集め方（scripts/lib/english-reading-sentences.mjs）とこの表に足す')
  const kinds = new Set(TEXTS.map((text) => text.kind))
  for (const [file, kind] of Object.entries(READERS)) {
    assert.ok(kinds.has(kind), `${file} の長文の種類 ${kind} が全件の集め方にない`)
    const source = [file, ...(READER_PARTS[file] ?? [])].map(read).join('\n')
    // 英作文は①準備・キーポイント・熟語の当たりを付けない（利用者の選択）。
    const props = kind === 'writing' ? ['prep=', 'check=', 'literalFor=', 'analysisFor='] : ['prep=', 'check=', 'literalFor=', 'keypointFor=', 'phraseAt=', 'analysisFor=']
    for (const prop of props) {
      assert.ok(source.includes(prop), `${file} が6段の ${prop} を渡していない`)
    }
  }
})

test('英語の長文の全件・全文に、②語句〜⑤和訳の表示に要るもの（構造台帳・入れ子の表示・目印・直訳・和訳・段落解説）がある', () => {
  // 英作文の問題文（kind: writing）は文の一覧（キーポイント・熟語の台帳が使う）には入れず、解析つきの全件にだけ入れる。
  const ids = Object.keys(englishReadingSentences())
  assert.deepEqual(TEXTS.filter((text) => text.kind !== 'writing').map((text) => text.id), ids)
  assert.ok(TEXTS.some((text) => text.kind === 'writing'))
  assert.equal(new Set(ids).size, ids.length, '長文の id が重なる')
  const problems = []
  for (const text of TEXTS) {
    // 英作文の問題文は段落解説を付けない（利用者の選択）。
    if (text.kind !== 'writing' && !READING_PARAGRAPH_GUIDES[text.id]?.length) problems.push(`${text.id}：段落解説がない`)
    text.sentences.forEach((sentence, index) => {
      const where = `${text.id}#${index + 1}`
      if (!`${sentence.ja ?? ''}`.trim()) problems.push(`${where}：⑤の和訳がない`)
      const literal = sentence.literal ?? readingLiteralUnits(text.id, index, sentence.en)
      if (!literal?.length) problems.push(`${where}：③の直訳がない`)
      // 英作文の問題文の見出し・時刻・表の行は文でないので、構造を持たない（③で直訳だけを出す）。
      if (sentence.fragment) return
      const structure = sentence.analysis?.structure
      if (!structure?.markup) {
        problems.push(`${where}：④の構造台帳がない`)
        return
      }
      const marks = discourseMarks(structure.markup)
      if (!marks.balanced) problems.push(`${where}：構造台帳の括弧が閉じない`)
      const layout = nestedRolePieces(structure, literal, sentence.en)
      if (!layout) {
        problems.push(`${where}：④の入れ子の表示に組めない`)
        return
      }
      const words = layout.pieces.filter((piece) => piece.type === 'word').map((piece) => piece.text)
      if (!discourseMarksForWords(structure.markup, words)) problems.push(`${where}：④のつなぎの語の目印が画面の語に移らない`)
    })
  }
  assert.deepEqual(problems.slice(0, 40), [], `${problems.length}件`)
})

test('英語の長文の全件に、①準備と⑥問題の中身がある', () => {
  const problems = []
  for (const text of TEXTS) {
    if (text.kind === 'passage') {
      if (!text.passage.vocab?.length) problems.push(`${text.id}：①の語彙がない`)
      if (!getReadingQuestions(text.id).length) problems.push(`${text.id}：⑥の問題がない`)
    } else if (text.kind === 'basic') {
      if (!text.passage.lessons?.length) problems.push(`${text.id}：①⑥の読解ルールと問題（lessons）がない`)
    } else if (text.kind === 'writing') {
      if (!text.passage.blocks.some((block) => block.t === 'ask' || block.t === 'question')) problems.push(`${text.id}：⑤の設問の指示がない`)
    } else if (text.kind === 'literature') {
      if (!getLiteratureReadingQuestions(text.id, text.passage).length) problems.push(`${text.id}：⑥の読解チェックがない`)
    } else {
      problems.push(`${text.id}：知らない種類 ${text.kind}`)
    }
  }
  assert.deepEqual(problems, [])
})

test('つなぎの語の目印は、全件の長文で1文ずつ読んだ記録と同じ（新しい長文・目印が変わった長文は読んで押す）', async () => {
  assert.deepEqual(await reviewProblems(), [])
})

test('長文を作るときのルールが、スキルと仕様書にある', () => {
  const skill = read('.claude/skills/reading-passage/SKILL.md')
  for (const word of ['①準備', '②語句', '③直訳', '④文型', '⑤和訳', '⑥問題', 'discourse-marker-review.mjs', 'reading-passage-completeness']) {
    assert.ok(skill.includes(word), `スキルに「${word}」がない`)
  }
  const spec = read('docs/reading-passage-spec.md')
  assert.match(spec, /## 9\. 長文を足すときにそろえる6段の表示/)
  assert.match(read('CLAUDE.md'), /\| reading-passage \|/)
})

// 英文の文字の大きさの依頼（requests/2026-12-24-english-text-size.json）の受け入れ条件。
// 2026-12-24 利用者: 英文の長文のフォントサイズ以上のフォントサイズを英文で使うようにしなさい。
//
// 英文を出す場所（lang="en" の要素と、例文・問題文・本文などの欄を出す所）を、部品と画面のソースから全部拾い、
// 長文の本文と同じ大きさの text-english か、それより大きい指定が効いていることを確かめる。
// 画面での実際の大きさは tests/english-text-size-screen.test.mjs が測る。
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { parseAst } from 'vite'
import { englishSize, isEnglishSentence, isEnglishText, sentenceSize } from '../src/lib/englishText.js'

const css = readFileSync('src/index.css', 'utf8')

// 日本語・数学の教材の画面（英文の教材ではない）。ここに英文の欄（lang="en"）が入ったら、下の検査が拾えるよう名前だけ外す。
const NOT_ENGLISH = /^(?:Koten|Kanbun|Gendai|Kokugo|Subject|Math|Battle|Mob)/

// 英文そのものを出す欄。
const ENGLISH_FIELD = /(?:\.en|\.example|xampleEn|\.sourceSentence|\.displayEn|\.firstSentenceOriginal|evidence\.text|completion\.text|segment\.text|orrectChoice\?\.text|\.q|\.phrase|\bmodel|question\.prompt|item\.prompt)$/

const OK_SIZE = /\btext-(?:english|lg|xl|[2-9]xl)\b/
const ANY_SIZE = /\btext-(?:english|xs|sm|base|lg|xl|[2-9]xl|\[[0-9.]+(?:px|rem|em)\])/g

// 英文ではないもの・大きさを渡す側で決めるもの。1件ずつ理由を書く（外すのはここに書いたものだけ）。
const EXEMPT = Object.freeze({
  'src/screens/EtymologyQuiz.jsx {question.prompt}': '日本語の問いかけ',
  'src/screens/InflectionStudy.jsx {category.example}': '変化形の語の並び（文ではない）',
  'src/screens/VocabCamera.jsx {item.q}': '写真から読んだ1語',
  'src/screens/WritingExam.jsx {extra.word}': '使わない1語',
  'src/components/ExplainedText.jsx {segment.text}': '日本語の解説の文。大きさは使う側が決める',
  'src/components/MeaningText.jsx {segment.text}': '日本語の意味・和訳。大きさは使う側が決める',
  'src/components/VocabularyHistoryRow.jsx {segment.text}': '見出しの漢字とふりがな',
  'src/components/WordRelations.jsx {segment.text}': '語の成り立ちの日本語の解説',
  'src/components/GrammarReferenceParts.jsx {word.headword}': '辞書の見出し語1語',
  'src/components/LongSentenceTranslation.jsx {part.en}': '文の要素の札（S・V など）。英文はすぐ下に text-english で出す',
  'src/components/MarkFigure.jsx {word}': '図形を付ける1語。大きさは使う側の英文が決める',
  'src/components/ReadingInstructorSections.jsx {SENTENCE_ROLES[role].en}': '用語の英語の名前',
  'src/components/ReadingInstructorSections.jsx {PARAGRAPH_READING.en}': '用語の英語の名前',
  'src/components/ReadingInstructorSections.jsx {tool.en}': '用語の英語の名前',
  'src/components/ReadingRuleCard.jsx {term.en}': '用語の英語の名前',
  'src/components/ReadingComprehensionCheck.jsx <ParaphraseTrail>': '部品の中（ParaphraseTrail）で text-english を付ける',
  'src/components/LayeredReadingText.jsx <p>': '長文の本文。外側の段落の並びの text-lg が効く（下のテストと画面のテストで確かめる）',
})

// lang="en" の要素の呼び名：中身が欄1つならその欄、そうでなければ要素の名前。
function elementName(source, node) {
  const inside = node.children.filter((child) => child.type !== 'JSXText' || source.slice(child.start, child.end).trim())
  if (inside.length === 1 && inside[0].type === 'JSXExpressionContainer') {
    const body = source.slice(inside[0].expression.start, inside[0].expression.end)
    if (/^[\w.?[\]]+$/.test(body)) return `{${body}}`
  }
  const { name } = node.openingElement
  return `<${source.slice(name.start, name.end)}>`
}

function places() {
  const found = []
  for (const dir of ['src/screens', 'src/components']) {
    for (const name of readdirSync(dir)) {
      if (!name.endsWith('.jsx')) continue
      const file = `${dir}/${name}`
      const source = readFileSync(file, 'utf8')
      const lineOf = (index) => source.slice(0, index).split('\n').length
      const attribute = (element, key) => element.openingElement.attributes.find((item) => item.name?.name === key)
      const visit = (node, stack) => {
        if (!node || typeof node !== 'object') return
        if (Array.isArray(node)) { node.forEach((item) => visit(item, stack)); return }
        if (node.type === 'JSXElement') {
          const className = attribute(node, 'className')
          const text = className ? source.slice(className.start, className.end) : ''
          const next = /(?:sentenceSize|englishSize)\(/.test(text) || text.match(ANY_SIZE) ? [...stack, text] : stack
          const lang = attribute(node, 'lang')
          if (lang && /^lang="en"$/.test(source.slice(lang.start, lang.end))) {
            found.push({ file, line: lineOf(node.start), what: elementName(source, node), size: next.at(-1) ?? null })
          }
          visit(node.openingElement.attributes, next)
          for (const child of node.children) {
            if (child.type === 'JSXExpressionContainer' && !NOT_ENGLISH.test(name)) {
              const body = source.slice(child.expression.start, child.expression.end)
              if (ENGLISH_FIELD.test(body) && /^[\w.?[\]]+$/.test(body)) found.push({ file, line: lineOf(child.start), what: `{${body}}`, size: next.at(-1) ?? null })
            }
            visit(child, next)
          }
          return
        }
        for (const key of Object.keys(node)) if (key !== 'type') visit(node[key], stack)
      }
      visit(parseAst(source, { lang: 'jsx' }).body, [])
    }
  }
  return found
}

const good = (size) => size !== null && (/(?:sentenceSize|englishSize)\(/.test(size) || (size.match(ANY_SIZE) ?? []).every((item) => OK_SIZE.test(item)))

test('英文を出す場所は全部、長文の本文と同じ大きさかそれより大きい指定で出す', () => {
  const found = places()
  assert.ok(found.length >= 100, `${found.length}か所しか拾えていない`)
  const small = []
  const used = new Set()
  for (const place of found) {
    if (good(place.size)) continue
    const key = `${place.file} ${place.what}`
    if (EXEMPT[key]) used.add(key)
    else small.push(`${place.file}:${place.line} ${place.what}（${place.size ?? '大きさの指定がない'}）`)
  }
  assert.deepEqual(small, [], '英文は text-english で出す（src/lib/englishText.js）')
  // 使われなくなった例外は表から消す。
  assert.deepEqual(Object.keys(EXEMPT).filter((key) => !used.has(key)), [])
})

test('長文の本文と text-english は同じ値を使い、片方だけ変わらない', () => {
  assert.match(css, /--text-english: 1\.1875rem;/)
  assert.match(css, /\.study-app-surface \.text-lg \{\s*font-size: var\(--text-english\);/)
  const layered = readFileSync('src/components/LayeredReadingText.jsx', 'utf8')
  assert.match(layered, /cx\(spacing \?\? 'space-y-8', 'text-lg leading-loose text-ink'\)/)
  // text-english を、アプリ全体の読みやすさの決まりで小さく上書きしない。
  assert.doesNotMatch(css, /\.text-english\s*[,{]/)
})

test('英文・英語・日本語の見分け', () => {
  for (const text of ['It is an orange.', 'Would you like some juice?', 'He said, “I am fine.”', 'I ___ a student.']) assert.ok(isEnglishSentence(text), text)
  for (const text of ['take part in', 'apple', 'Good morning.', '私は学生です。', '例 She is kind.（is が be動詞）', '', null, undefined]) assert.ok(!isEnglishSentence(text), String(text))
  assert.ok(isEnglishText('After dinner'))
  assert.ok(!isEnglishText('夕食の後'))
  assert.equal(sentenceSize('It is an orange.', 'text-sm'), 'text-english')
  assert.equal(sentenceSize('orange', 'text-sm'), 'text-sm')
  assert.equal(englishSize('After dinner', 'text-sm'), 'text-english')
  assert.equal(englishSize('夕食の後', 'text-sm'), 'text-sm')
})

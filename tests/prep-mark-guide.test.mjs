// 英語の長文の①準備の「④文型の記号の見方」（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 利用者「長文の準備で、記号やトピックセンテンス等の解説を追加して、④文型でルールを適用した読解や記号による判断方法を絡めて解説しなさい。」
// ①準備のある英語の長文の全件（受験長文・ロングリーディング・基礎長文・名作の英語）で、記号の種類ごとの解説・実例と、段落ごとの中心文を確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { MARK_GUIDE_KINDS, MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE, WHOLE_TEXT_ADVICE } from '../src/data/mark-guide.js'
import { READING_RULES_BY_ID } from '../src/data/reading-rules.js'
import { DISCOURSE_MARK_KINDS, discourseMarks } from '../src/lib/discourse-markers.js'
import { ENGLISH_KEY_PARAGRAPHS } from '../src/data/key-sentences.js'
import { markGuideForText } from '../src/lib/markGuide.js'
import { literatureParagraphs } from '../src/data/literature-sentences.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// ①準備のある長文（英作文の問題文は①準備がないので外す）
const texts = (await englishReadingTextsWithAnalyses()).filter((text) => text.kind !== 'writing')

// 画面と同じ入力で中身を作る
function guideOf(text) {
  let starts
  if (text.kind === 'literature') starts = new Set(literatureParagraphs(text.passage).map((paragraph) => paragraph.sentences[0]?.index))
  return markGuideForText(text.id, text.sentences.map((sentence, index) => ({
    en: sentence.en,
    ja: sentence.ja,
    paragraphStart: starts ? starts.has(index) : text.passage.sentences[index]?.paragraphStart,
    markup: sentence.analysis?.structure?.markup,
  })))
}
const guides = texts.map((text) => ({ text, guide: guideOf(text) }))

test('①準備のある英語の長文は 受験長文・ロングリーディング42本・基礎長文50本・名作の英語7作品の99本', () => {
  const kinds = {}
  for (const text of texts) kinds[text.kind] = (kinds[text.kind] ?? 0) + 1
  assert.deepEqual(kinds, { passage: 42, basic: 50, literature: 7 })
})

test('①準備を描く3つの部品と名作の英語の①が、記号の見方を出して④文型へ進める', () => {
  for (const path of ['src/screens/ReadingPrep.jsx', 'src/screens/BasicReadingPrep.jsx', 'src/screens/LiteratureReader.jsx']) {
    const source = read(path)
    assert.match(source, /<SvocMarkGuide\b[^>]*guide=\{markGuide\}/, path)
    assert.match(source, /markGuideForText\(/, path)
  }
  for (const path of ['src/screens/Reader.jsx', 'src/components/ExtendedReader.jsx', 'src/screens/BasicReadingLesson.jsx']) {
    assert.match(read(path), /onOpenSvoc=\{\(\) => setStep\('svoc'\)\}/, path)
  }
  assert.match(read('src/screens/LiteratureReader.jsx'), /onOpenSvoc=\{\(\) => setStep\('svoc'\)\}/)
})

test('記号の全10種類に、意味・見分ける語・判断のしかた・④での見え方・読解ルールがある', () => {
  const ids = MARK_GUIDE_KINDS.map((kind) => kind.id)
  assert.deepEqual([...ids].sort(), [...DISCOURSE_MARK_KINDS, 'ref', 'example', 'wavy', 'key'].sort())
  for (const kind of MARK_GUIDE_KINDS) {
    for (const field of ['symbol', 'name', 'words', 'means', 'svoc']) assert.ok(`${kind[field] ?? ''}`.trim(), `${kind.id} の ${field}`)
    assert.ok(kind.judge.length >= 2, `${kind.id} の判断のしかた`)
    assert.ok(kind.rules.length >= 1, `${kind.id} の読解ルール`)
    for (const id of kind.rules) assert.ok(READING_RULES_BY_ID[id], `${kind.id} の読解ルール ${id}`)
    // ④での見え方は、文型の言葉（S・V・M・主節）で書く。画面が「④文型では：」に続けて出すので、文の中で④をくり返さない
    assert.doesNotMatch(kind.svoc, /④/, `${kind.id} の④での見え方`)
    assert.match(`${kind.svoc}${kind.judge.join('')}`, /\bS\b|\bV\b|\bM|主節|骨組み|並ぶ要素/, `${kind.id} は文型の言葉で判断を書く`)
  }
})

test('記号とルールで読む手順：全段に読解ルールがあり、記号の全10種類を手順か中心文の解説で使う', () => {
  assert.ok(MARK_READING_STEPS.length >= 5)
  const text = [...MARK_READING_STEPS.map((step) => `${step.title}${step.text}`), TOPIC_SENTENCE_GUIDE.text, ...TOPIC_SENTENCE_GUIDE.clues].join('')
  for (const step of MARK_READING_STEPS) {
    assert.ok(step.rules.length >= 1, step.title)
    for (const id of step.rules) assert.ok(READING_RULES_BY_ID[id], `${step.title} の ${id}`)
  }
  for (const kind of MARK_GUIDE_KINDS) assert.ok(text.includes(kind.symbol), `手順に ${kind.symbol}（${kind.name}）がない`)
})

test('全99本：④に出る記号の種類ごとに、その長文の実例（記号の付く語・和訳）がある', () => {
  let pairs = 0
  const problems = []
  for (const { text, guide } of guides) {
    assert.equal(guide.kinds.length, MARK_GUIDE_KINDS.length)
    for (const kind of guide.kinds) {
      if (!kind.count) {
        assert.equal(kind.example, null)
        continue
      }
      pairs += 1
      const example = kind.example
      if (!example) {
        problems.push(`${text.id} ${kind.id}：実例がない`)
        continue
      }
      const sentence = text.sentences[example.index]
      if (example.en !== sentence.en) problems.push(`${text.id} ${kind.id}：実例の文が本文と違う`)
      if (!`${example.ja ?? ''}`.trim()) problems.push(`${text.id} ${kind.id}：和訳がない`)
      if (!example.words.some((word) => word.on || word.open)) problems.push(`${text.id} ${kind.id}：記号の付く語がない`)
      // ④と同じ判定の記号であること
      const marks = discourseMarks(sentence.analysis.structure.markup)
      if (kind.id === 'key' && !marks.key) problems.push(`${text.id}：赤の実例が④で赤でない`)
      if (kind.id === 'wavy' && !marks.wavy) problems.push(`${text.id}：波線の実例が④で波線でない`)
      if (['contrast', 'forward', 'reason', 'summary', 'add'].includes(kind.id) && !marks.words.some((word) => word.kind === kind.id)) {
        problems.push(`${text.id} ${kind.id}：実例が④でその記号でない`)
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.ok(pairs >= 500, `（長文, 記号）の組 ${pairs}`)
})

test('全99本：トピックセンテンス（中心文）を段落ごとに出すか、赤が付かない理由と代わりに追う点を出す', () => {
  let withKeys = 0
  let keySentences = 0
  for (const { text, guide } of guides) {
    const decision = ENGLISH_KEY_PARAGRAPHS[text.id]
    assert.ok(decision !== undefined, `${text.id} に段落の判断がない`)
    if (typeof decision === 'string') {
      assert.ok(guide.whole, `${text.id} の理由`)
      assert.ok(guide.wholeAdvice, `${text.id} の代わりに追う点`)
      assert.equal(guide.paragraphs.length, 0)
      continue
    }
    assert.equal(guide.paragraphs.length, decision.length, text.id)
    const keys = guide.paragraphs.filter((item) => item.sentence)
    assert.equal(keys.length, decision.filter((item) => typeof item === 'number').length, text.id)
    for (const item of guide.paragraphs) {
      if (item.sentence) {
        const marks = discourseMarks(text.sentences[item.sentence.index].analysis.structure.markup)
        assert.ok(marks.key, `${text.id} 第${item.paragraph}段落の中心文が④で赤でない`)
        assert.ok(item.sentence.words?.length, `${text.id} 第${item.paragraph}段落`)
      } else {
        assert.ok(item.reason, `${text.id} 第${item.paragraph}段落の理由`)
      }
    }
    if (keys.length) withKeys += 1
    keySentences += keys.length
  }
  for (const code of new Set(Object.values(ENGLISH_KEY_PARAGRAPHS).filter((value) => typeof value === 'string'))) {
    assert.ok(WHOLE_TEXT_ADVICE[code], `理由の記号 ${code} の代わりに追う点`)
  }
  assert.ok(withKeys >= 60, `中心文のある長文 ${withKeys}`)
  assert.ok(keySentences >= 300, `中心文 ${keySentences}`)
})

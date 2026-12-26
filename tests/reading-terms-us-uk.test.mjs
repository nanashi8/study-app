// 「赤の文」を内容で呼ぶ言い方にし、逆接の説明を見直し、英米の英語教育を調べて読解の要点に活かす
// （requests/2026-12-18-reading-terms-us-uk-review.json）。
// 2026-12-18 利用者「赤の文という表現を適切な表現に言い換えなさい。逆説の接続詞の説明も見直しなさい。英米の英語教育について入念に調べて、
//   コンテンツの参考資料としながら、読解の要点にコンテンツとして活かせないか見直しなさい。」
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MARK_GUIDE_KINDS, MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE } from '../src/data/mark-guide.js'
import { READING_RULES_BY_ID, READING_TERMS } from '../src/data/reading-rules.js'
import { MARK_INSTRUCTOR_NOTES, RULE_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-guide.js'
import { READING_STRATEGY_TOOLS, readingStrategyToolsFor } from '../src/data/reading-strategy-tools.js'
import { READING_KEY_POINT_ITEMS } from '../src/lib/readingKeyPoints.js'
import { markTextParts } from '../src/lib/markTextParts.js'

const ROOT = new URL('..', import.meta.url).pathname
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const files = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
  const path = `${dir}/${entry.name}`
  if (entry.isDirectory()) return files(path)
  return /\.(jsx?|mjs)$/.test(entry.name) ? [path] : []
})
const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')

test('「赤の文」のように色で文を呼ばない（色は④文型での見え方の説明だけ）', () => {
  const COLOR_NAMES = /赤の文|赤のない|赤をつな|赤（トピック|（赤）|文型の赤）/
  const found = []
  // 英語の長文の読み方の説明を持つファイル（理科などの「（赤）」は色の名前なので対象にしない）。
  const READING_FILES = [
    'src/data/mark-guide.js', 'src/data/reading-instructor-guide.js', 'src/data/reading-instructor-notes.js', 'src/data/reading-rules.js',
    'src/data/reading-strategy-tools.js', 'src/data/reading-paragraph-guides.js', 'src/data/reading-keypoints.js', 'src/data/reading-gists.js',
    'src/data/reading-rule-figures.js', 'src/data/reading-paragraph-applications.js', 'src/data/key-sentences.js',
    'src/lib/svocReadingGuide.js', 'src/lib/markGuide.js', 'src/lib/reading-grammar.js',
    ...files('src/components').filter((path) => /SvocMarkGuide|SvocReadingGuide|ReadingInstructorSections|ReadingRuleCard|ReadingSteps|MarkFigure/.test(path)),
    'src/screens/ReadingKeyPoints.jsx', 'src/screens/ReadingPrep.jsx', 'src/screens/BasicReadingPrep.jsx',
  ]
  for (const path of READING_FILES) {
    if (COLOR_NAMES.test(withoutComments(read(path)))) found.push(path)
  }
  assert.deepEqual(found, [])
  assert.equal(MARK_READING_STEPS[0].title, 'トピックセンテンスで、段落の要旨を捉える')
  assert.match(MARK_INSTRUCTOR_NOTES.key, /^トピックセンテンスをつなぐと/)
})

test('逆接の説明：逆接・譲歩・対比の3つの働きと品詞を分け、重く読むのは位置ではなく主節と教える', () => {
  const contrast = MARK_GUIDE_KINDS.find((kind) => kind.id === 'contrast')
  assert.equal(contrast.name, '逆接・譲歩・対比')
  for (const word of ['等位接続詞', '接続副詞', '従属接続詞', 'ピリオドかセミコロン']) assert.ok(contrast.words.includes(word), word)
  assert.match(contrast.means, /逆接.*譲歩.*対比/)
  const judge = contrast.judge.join('\n')
  assert.match(judge, /位置ではない/)
  assert.match(judge, /B, although A\./)
  assert.match(judge, /どちらが正しいとは限らない/)
  // 2026-12-26、◇（問題提起・問いかけ）の手順を2番目に足したので、番号ではなく記号で引く（requests/2026-12-26-question-diamond-mark.json）
  const contrastStep = MARK_READING_STEPS.find((step) => step.title.includes('▷◁'))
  assert.match(contrastStep.title, /逆接・譲歩・対比/)
  assert.match(contrastStep.text, /主節/)
  assert.match(MARK_INSTRUCTOR_NOTES.contrast, /位置だけで決めると/)
  assert.match(RULE_INSTRUCTOR_NOTES['contrast-concession'], /主節/)
  assert.match(READING_RULES_BY_ID['contrast-concession'].caution, /位置ではなく主節/)
  assert.ok(TOPIC_SENTENCE_GUIDE.clues.some((clue) => /主節の文.*on the other hand/.test(clue)))
  // 「前は認める内容、後ろが言いたいこと」と位置だけで決める言い方を残さない。
  for (const path of ['src/data/mark-guide.js', 'src/data/reading-instructor-guide.js', 'src/data/reading-rules.js', 'src/lib/svocReadingGuide.js']) {
    assert.doesNotMatch(withoutComments(read(path)), /前は認める内容、後ろが言いたいこと/, path)
  }
  const terms = Object.fromEntries(READING_TERMS.map((term) => [term.en, term]))
  assert.equal(terms.concession.name, '譲歩')
  assert.equal(terms.contrast.name, '対比')
})

test('英米の英語教育の参考資料を docs に残し（画面には出典を出さない）、活かした所を書く', () => {
  const doc = read('docs/reading-us-uk-references.md')
  assert.ok((doc.match(/https:\/\//g) ?? []).length >= 12, '資料のURL')
  for (const word of ['Common Core', 'National Curriculum', 'text structure', 'concession', 'They Say / I Say', 'Somebody', 'context clues']) {
    assert.ok(doc.toLowerCase().includes(word.toLowerCase()), word)
  }
  for (const tool of READING_STRATEGY_TOOLS) assert.ok(doc.includes(tool.name), `活かした所：${tool.name}`)
  // 画面の部品とデータには出典を書かない。
  const shown = withoutComments(read('src/data/reading-strategy-tools.js')) + withoutComments(read('src/components/ReadingInstructorSections.jsx'))
  assert.doesNotMatch(shown, /https?:\/\/|Reading Rockets|Common Core|They Say/)
})

test('読解の要点に、文章の種類に合う英米の読み方の道具を出す（中身をばらさない一般の道具・99本すべて）', () => {
  assert.deepEqual(READING_STRATEGY_TOOLS.map((tool) => tool.id), ['previewing', 'author-purpose', 'text-structure', 'claim-evidence', 'story-summary', 'context-clues'])
  for (const item of READING_KEY_POINT_ITEMS) {
    const tools = readingStrategyToolsFor(item.genre).map((tool) => tool.id)
    assert.ok(tools.length >= 3, `${item.id}：${tools.length}`)
    assert.ok(tools.includes('previewing') && tools.includes('context-clues'), item.id)
    if (['論説文', '説明文', '随筆'].includes(item.genre)) assert.ok(tools.includes('text-structure'), item.id)
    if (['物語文', '小説', '童話'].includes(item.genre)) assert.ok(tools.includes('story-summary'), item.id)
    if (item.genre === '論説文') assert.ok(tools.includes('claim-evidence'), item.id)
  }
  for (const tool of READING_STRATEGY_TOOLS) {
    const texts = [tool.text, ...(tool.steps ?? []), ...(tool.rows ?? []).flat()]
    for (const text of texts) {
      assert.doesNotMatch(text, /合図|キーポイント|講師|赤の文/, `${tool.id}：${text}`)
      assert.equal(markTextParts(text).map((part) => part.text ?? '').join('').match(/[▷◁⬜◯]/u), null, text)
    }
    assert.ok(tool.steps || tool.rows, tool.id)
  }
  const page = read('src/screens/ReadingKeyPoints.jsx')
  assert.ok(page.indexOf('<ParagraphReading') < page.indexOf('<ReadingStrategyTools genre={item.genre} />'))
  assert.ok(page.indexOf('<ReadingStrategyTools') < page.indexOf('data-reading-key-point-rules='))
})

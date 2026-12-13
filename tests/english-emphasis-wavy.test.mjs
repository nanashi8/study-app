// 英語の長文の④文型の強調表現・筆者の主張の波線（requests/2026-12-13-english-emphasis-wavy.json）。
// 2026-12-13 利用者「英語の強調表現にも、国語のように波線を付しなさい。」
// 候補の言い方（scripts/english-emphasis-wavy.mjs の EMPHASIS_CANDIDATES）に当たった全か所が台帳の行になっていて、
// 書き出した台帳・画面が読むデータが道具の判断と同じであること、波線の範囲と出し入れの作りを全件で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildLedger, ledgerJson, wavyModule, isStoryText, emphasisCandidates } from '../scripts/english-emphasis-wavy.mjs'
import { discourseMarks, discourseMarksForWords, parseMarkup, flattenWords, innermostRole } from '../src/lib/discourse-markers.js'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { ENGLISH_EMPHASIS_WAVY } from '../src/data/english-emphasis-wavy.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const built = await buildLedger()
const texts = await englishReadingTextsWithAnalyses()

test('ledger: 候補の全か所が台帳の行になり、書き出した台帳と画面のデータが道具の判断と同じ', () => {
  assert.equal(read('docs/audits/english-emphasis-wavy-ledger.json'), ledgerJson(built.ledger), 'node scripts/english-emphasis-wavy.mjs で書き直す')
  assert.equal(read('src/data/english-emphasis-wavy.js'), wavyModule(built.wavy), 'node scripts/english-emphasis-wavy.mjs で書き直す')
  // 2026-12-13 の時点：構造を持つ3,118文（118本）で候補 526か所（物語 112・問い 5・読んで決めた 409）、波 166・波線の文 151
  assert.equal(built.candidates, 526)
  const rows = Object.values(built.ledger).flat()
  assert.equal(rows.length, built.candidates)
  assert.equal(rows.filter((row) => row.split(':')[2] === '波').length, 166)
  assert.equal(Object.keys(built.wavy).length, 151)
  // 行はどれも 波 か、付けない理由のある 外
  for (const row of rows) assert.match(row, /^\d+:[^:]+:(?:波(?::[^:]+)?|外:.{8,})$/, row)
})

test('candidates: 台帳の行は、その文の候補とちょうど同じ（書き漏れ・余りがない）', () => {
  let sentences = 0
  for (const text of texts) {
    const rows = built.ledger[text.id] ?? []
    const expected = []
    text.sentences.forEach((sentence, index) => {
      const markup = sentence.analysis?.structure?.markup
      if (!markup) return
      sentences += 1
      const { words } = discourseMarks(markup, { wavy: false })
      const roles = flattenWords(parseMarkup(markup).root).map(innermostRole)
      for (const item of emphasisCandidates(words, roles)) expected.push(`${index + 1}:${item.text}${item.nth > 1 ? `#${item.nth}` : ''}`)
    })
    assert.deepEqual(rows.map((row) => row.split(':').slice(0, 2).join(':')), expected, text.id)
  }
  assert.equal(sentences, 3118) // 118本・3,161文のうち、構造を持つ文（英作文の見出し・時刻などのまとまりを除く）
})

test('story: 物語（名作・物語の長文）の文には波線を引かない（現代文の小説と同じ）', () => {
  let story = 0
  for (const text of texts.filter(isStoryText)) {
    for (const sentence of text.sentences) {
      const markup = sentence.analysis?.structure?.markup
      if (markup) assert.equal(discourseMarks(markup).wavy, null, `${text.id}：${sentence.en}`)
    }
    for (const row of built.ledger[text.id] ?? []) {
      story += 1
      assert.match(row, /:外:物語の文で、筆者の主張ではない$/, `${text.id} ${row}`)
    }
  }
  assert.equal(story, 112)
})

test('range: 波線は文頭のつなぎの語の記号の後ろ（または台帳の始まりの語）から文末まで、画面の語に移しても同じ', () => {
  let shown = 0
  for (const text of texts) {
    text.sentences.forEach((sentence) => {
      const markup = sentence.analysis?.structure?.markup
      if (!markup) return
      const { words, wavy, marks } = discourseMarks(markup)
      if (!wavy) return
      shown += 1
      assert.equal(wavy[1], words.length - 1, sentence.en)
      const head = marks.find((mark) => mark.a === 0 && mark.kind !== 'example')
      assert.ok(wavy[0] >= (head ? head.b + 1 : 0) || wavy[0] === 0, sentence.en)
      // 文頭のつなぎの語の図形には波線を重ねない
      for (let i = 0; i < wavy[0]; i++) assert.equal(words[i].wavy, false)
      assert.equal(words.filter((word) => word.wavyFirst).length, 1)
      assert.equal(words.filter((word) => word.wavyLast).length, 1)
      const screen = discourseMarksForWords(markup, words.map((word) => word.text))
      assert.deepEqual(screen.map((word) => word.wavy), words.map((word) => word.wavy))
    })
  }
  assert.equal(shown, 151)
  assert.ok(Object.values(ENGLISH_EMPHASIS_WAVY).every(([a, b]) => a <= b))
})

test('decisions: 利用者が見て分かる例（強調構文・What … is・do＋動詞・主張の should）に波線、事実の must・お知らせ・問いには引かない', () => {
  const rowOf = (id, key) => (built.ledger[id] ?? []).find((row) => row.startsWith(`${key}:`))
  assert.match(rowOf('p_ext_4000_generational_city', '200:what … is'), /:波$/)
  assert.match(rowOf('p_ext_4000_generational_city', '200:do＋動詞'), /:波$/)
  assert.match(rowOf('br2_homework', '6:should'), /:波:I$/)
  assert.match(rowOf('p_3_school_garden', '3:have to'), /:外:事実/)
  assert.match(rowOf('p_4_library_event', '8:should'), /:外:お知らせ/)
  assert.match(rowOf('p_pre1_dark_sky_policy', '13:should'), /:外:問い/)
})

test('screen-parts: ④の語に波線の部品を置き、「波線」で見えなくするだけ（場所は残す）。波は1色', () => {
  const nested = read('src/components/NestedRoleSentence.jsx')
  assert.match(nested, /data-dm-wavy=\{mark\?\.wavy/)
  assert.match(nested, /function drawWavyLines\(box\)/)
  assert.match(nested, /drawWavyLines\(box\)\n/)
  assert.match(nested, /data-dm-wavy-overlay=""/)
  const steps = read('src/components/ReadingSteps.jsx')
  assert.match(steps, /id: 'wavy', label: '波線', hideClass: 'dm-hide-wavy'/)
  assert.match(steps, /wavy: true \}\)/)
  const css = read('src/index.css')
  assert.match(css, /\.dm-hide-wavy \.dm-wavy-line \{\s*visibility: hidden;/)
  const block = css.slice(css.indexOf('.dm-wavy-line {'), css.indexOf('.dm-hide-wavy'))
  // 現代文の波線（.gd-wavy）と同じ墨色 #1e1b4b
  assert.match(block, /stroke='%231e1b4b'/)
  assert.doesNotMatch(block, /display: none/)
})

test('rules: 仕様書・スキル・目印を読む道具に波線の決まりがある', () => {
  assert.match(read('docs/reading-passage-spec.md'), /波線/)
  assert.match(read('.claude/skills/reading-passage/SKILL.md'), /english-emphasis-wavy/)
  assert.match(read('scripts/discourse-marker-review.mjs'), /〰\{/)
})

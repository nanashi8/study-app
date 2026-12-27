// 要点のページの読解方法を、一流予備校・塾の講師の解説にする（requests/2026-12-18-reading-key-points-guides.json）。
// 2026-12-18 利用者「読解方法は一流予備校・塾の講師として解説しなさい。」
//   「トピックセンテンスに以外に英米の英語教育で採用されている読解方法も取り入れてなんとかセンテンスとして読解力向上のために
//    一流予備校・塾の講師として解説しなさい。」
// 確認への回答：長文ごとの講師の解説を足す／パラグラフリーディングを入れる（論説・説明文だけ）／赤の文はトピックセンテンス（中心文）。
// 中身は英語の長文99本の全部をデータで確かめ、画面で代表を開くのは tests/reading-key-points-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_KEY_POINT_ITEMS, readingKeyPointSentences } from '../src/lib/readingKeyPoints.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'
import {
  MARK_INSTRUCTOR_NOTES,
  MARK_STEP_INSTRUCTOR_NOTES,
  PARAGRAPH_READING,
  PARAGRAPH_READING_GENRES,
  ROLE_SET_BY_GENRE,
  RULE_INSTRUCTOR_NOTES,
  SENTENCE_ROLES,
  SENTENCE_ROLE_SETS,
} from '../src/data/reading-instructor-guide.js'
import { READING_RULES } from '../src/data/reading-rules.js'
import { MARK_GUIDE_KINDS, MARK_READING_STEPS } from '../src/data/mark-guide.js'
import { readLedger, reviewState } from '../scripts/reading-instructor-review.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const japanese = (text, label, [min, max]) => {
  assert.ok(text.length >= min && text.length <= max, `${label}：${text.length}字（${min}〜${max}字）`)
  assert.match(text, /[ぁ-ん]/, `${label}：日本語で書く`)
  assert.match(text, /。$|？$/, `${label}：文で終える`)
  // 長文の画面・部品で使わない呼び名（tests/reading-rule-keypoint.test.mjs と同じ決まり）。
  assert.doesNotMatch(text, /合図|キーポイント/, `${label}：使わない呼び名`)
}

test('英語の長文99本すべてに、本文の文を引いた講師の解説（読む前に決めること・止まる文・設問の解き方）がある', () => {
  assert.equal(READING_KEY_POINT_ITEMS.length, 99 + 4)
  assert.deepEqual(Object.keys(READING_INSTRUCTOR_NOTES).sort(), READING_KEY_POINT_ITEMS.map((item) => item.id).sort())
  for (const item of READING_KEY_POINT_ITEMS) {
    const note = READING_INSTRUCTOR_NOTES[item.id]
    const sentences = readingKeyPointSentences(item.id)
    japanese(note.lead, `${item.id} 読む前`, [40, 240])
    japanese(note.exam, `${item.id} 設問`, [40, 240])
    assert.equal(note.points.length, 3, `${item.id}：止まる文は3つ`)
    const ats = note.points.map(([at]) => at)
    assert.deepEqual([...ats].sort((a, b) => a - b), ats, `${item.id}：本文の順`)
    assert.equal(new Set(ats).size, ats.length, `${item.id}：同じ文を2回引かない`)
    for (const [at, text] of note.points) {
      assert.ok(Number.isInteger(at) && at >= 1 && at <= sentences.length, `${item.id}：第${at}文は本文にない（全${sentences.length}文）`)
      japanese(text, `${item.id} 第${at}文`, [40, 200])
    }
  }
})

test('英米の英語教育の文の役割を、長文ごとに人が決めた文で示す（論説・説明は段落の型、物語はストーリーマップ、案内・手紙は目的とお願い）', () => {
  const sets = { essay: 0, story: 0, notice: 0 }
  for (const item of READING_KEY_POINT_ITEMS) {
    const note = READING_INSTRUCTOR_NOTES[item.id]
    const setId = ROLE_SET_BY_GENRE[item.genre]
    assert.ok(setId, `${item.id}：ジャンル ${item.genre} の役割の組`)
    const sentences = readingKeyPointSentences(item.id)
    assert.ok(note.roles.length >= 2, `${item.id}：役割の文 ${note.roles.length}`)
    for (const [at, role] of note.roles) {
      assert.ok(at >= 1 && at <= sentences.length, `${item.id}：第${at}文`)
      assert.ok(SENTENCE_ROLE_SETS[setId].roles.includes(role), `${item.id}：${item.genre} に ${role}`)
    }
    // 物語は設定と結末、案内・手紙は目的、論説・説明はまとめの文（テーシスかコンクルーディング）を必ず示す。
    const used = new Set(note.roles.map(([, role]) => role))
    if (setId === 'story') assert.ok(used.has('setting') && used.has('resolution'), `${item.id}：設定と結末`)
    if (setId === 'notice') assert.ok(used.has('purpose'), `${item.id}：目的`)
    if (setId === 'essay') assert.ok(used.has('thesis') || used.has('concluding'), `${item.id}：主張かまとめ`)
    sets[setId] += 1
  }
  assert.equal(sets.essay + sets.story + sets.notice, 99 + 4)
  // 役割の名前・英語の名前・講師の説明がそろう。
  for (const [id, role] of Object.entries(SENTENCE_ROLES)) {
    assert.ok(role.name && role.en && role.short, id)
    japanese(role.text, `役割 ${id}`, [40, 200])
  }
  for (const set of Object.values(SENTENCE_ROLE_SETS)) for (const role of set.roles) assert.ok(SENTENCE_ROLES[role], role)
})

test('パラグラフリーディングは論説文・説明文の要点のページだけに出し、第1文と決めつけない注意と、物語・案内に当てはめないことを書く', () => {
  assert.deepEqual([...PARAGRAPH_READING_GENRES].sort(), ['説明文', '論説文'])
  assert.ok(PARAGRAPH_READING.steps.length >= 4)
  const cautions = PARAGRAPH_READING.cautions.join('')
  assert.match(cautions, /最初の文とは限りません/)
  assert.match(cautions, /物語・案内・手紙/)
  const essays = READING_KEY_POINT_ITEMS.filter((item) => PARAGRAPH_READING_GENRES.includes(item.genre)).length
  assert.ok(essays >= 60, `論説文・説明文 ${essays}本`)
  const parts = read('src/components/ReadingInstructorSections.jsx')
  assert.match(parts, /if \(!PARAGRAPH_READING_GENRES\.includes\(genre\)\) return null/)
  assert.match(read('src/screens/ReadingKeyPoints.jsx'), /<ParagraphReading genre=\{item\.genre\} \/>/)
})

test('共通の説明（読解ルール30件・記号10種類・読む手順7つ）に講師のひとことを添え、カードと記号の見方に出す', () => {
  assert.deepEqual(Object.keys(RULE_INSTRUCTOR_NOTES).sort(), READING_RULES.map((rule) => rule.id).sort())
  assert.equal(READING_RULES.length, 30)
  for (const [id, text] of Object.entries(RULE_INSTRUCTOR_NOTES)) japanese(text, `ルール ${id}`, [40, 160])
  assert.deepEqual(Object.keys(MARK_INSTRUCTOR_NOTES).sort(), MARK_GUIDE_KINDS.map((kind) => kind.id).sort())
  for (const [id, text] of Object.entries(MARK_INSTRUCTOR_NOTES)) japanese(text, `記号 ${id}`, [40, 160])
  assert.equal(MARK_STEP_INSTRUCTOR_NOTES.length, MARK_READING_STEPS.length)
  MARK_STEP_INSTRUCTOR_NOTES.forEach((text, index) => japanese(text, `手順 ${index + 1}`, [30, 160]))
  const card = read('src/components/ReadingRuleCard.jsx')
  assert.equal(card.match(/<InstructorNote text=\{RULE_INSTRUCTOR_NOTES\[rule\.id\]\}/g)?.length, 2, 'ルールのカードの畳んだ形と全文の形')
  const guide = read('src/components/SvocMarkGuide.jsx')
  assert.match(guide, /<InstructorNote text=\{MARK_INSTRUCTOR_NOTES\[kind\.id\]\}/)
  assert.match(guide, /<InstructorNote text=\{MARK_STEP_INSTRUCTOR_NOTES\[index\]\}/)
})

test('要点のページは、読む前の道具（読む前に決めること・読み方の型・パラグラフリーディング）を出す', () => {
  const screen = read('src/screens/ReadingKeyPoints.jsx')
  const at = (marker) => {
    const index = screen.indexOf(marker)
    assert.ok(index > 0, marker)
    return index
  }
  // 2026-12-18 から、読む前の道具だけを出す（requests/2026-12-18-reading-key-points-no-spoiler.json）。主張・流れ・キーポイントの文は
  // ④文型と読後へ移した。並び：読む前に決めること → 読み方の型 → パラグラフリーディング → 読解ルール → 記号の見方 → 本文を読む。
  const order = ['data-reading-before-lead', '<ReadingTypeGuide', '<ParagraphReading', 'data-reading-key-point-rules=', '<SvocMarkGuide', 'data-reading-key-point-read'].map(at)
  assert.deepEqual([...order].sort((a, b) => a - b), order)

})

test('講師の解説と文の役割は、本文と設問を読んで書いた記録の指紋と合う（変えたら --sheet で読み直して --stamp）', () => {
  const ledger = readLedger()
  const state = reviewState()
  assert.equal(ledger.common, state.common, '共通の講師のひとこと')
  assert.equal(Object.keys(ledger.passages).length, 99 + 4)
  const stale = Object.keys(state.passages).filter((id) => ledger.passages[id] !== state.passages[id])
  assert.deepEqual(stale, [])
})

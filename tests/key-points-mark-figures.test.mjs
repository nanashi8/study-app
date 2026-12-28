// 読解の要点に出る記号（図形）を、本文の④文型と同じ描き方で描く（requests/2026-12-18-key-points-mark-figures.json）。
// 2026-12-18 利用者「読解の要点に表示されている図形は、本文のものと同じように描画しなさい。」
// 文字の記号（▷◁・▷・◁・⬜︎・◯）は部品 MarkFigure が④文型と同じ形（MARK_SHAPES）・同じ線（.dm-shape など）で描く。
// 中身はデータで全件（要点のページに出る説明の文のすべて）、画面は tests/reading-key-points-screen.test.mjs が代表を開く。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { markTextParts } from '../src/lib/markTextParts.js'
import { MARK_SHAPES } from '../src/lib/discourseMarkDraw.js'
import { MARK_GUIDE_KINDS, MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE, WHOLE_TEXT_ADVICE } from '../src/data/mark-guide.js'
import {
  MARK_INSTRUCTOR_NOTES,
  MARK_STEP_INSTRUCTOR_NOTES,
  PARAGRAPH_READING,
  RULE_INSTRUCTOR_NOTES,
  SENTENCE_ROLES,
  SENTENCE_ROLE_SETS,
} from '../src/data/reading-instructor-guide.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const GLYPH = /[▷◁⬜◯]/u

test('④文型と同じ形と線で描く（形は MARK_SHAPES、線は .dm-shape・.dm-ref-line・.dm-wavy-line・.dm-key-band・.dm-paren）', () => {
  const figure = read('src/components/MarkFigure.jsx')
  assert.match(figure, /import \{ MARK_SHAPES, TURN_SHAPE \} from '\.\.\/lib\/discourseMarkDraw\.js'/)
  for (const name of ['dm-shape', 'dm-ref-line', 'dm-wavy-line', 'dm-key-band', 'dm-paren']) assert.ok(figure.includes(name), name)
  // ④文型の部品の形と同じ（④の部品に書かれた形の点を照らす）。
  const nested = read('src/components/NestedRoleSentence.jsx')
  for (const [kind, shapes] of Object.entries(MARK_SHAPES)) {
    for (const [tag, attributes] of shapes) {
      const values = Object.values(attributes).join('|')
      assert.ok(nested.includes(`'${tag}'`) && Object.values(attributes).every((value) => nested.includes(`${value}`)), `${kind}：${tag} ${values}`)
    }
  }
  // 図形は横が語＋左右 .3em、縦1.5文字（④と同じ大きさ）。
  assert.match(figure, /px-\[0\.3em\]/)
  // 縦書き（国語）では、縦が語・横1.5文字に入れかわる（requests/2026-12-28-kokugo-vertical-app.json）。
  assert.match(figure, /width: vertical \? '1\.5em' : '100%', height: vertical \? '100%' : '1\.5em'/)
})

test('文の中の記号の文字は、すべて図形に置きかわる（要点のページに出る説明の文の全部）', () => {
  const texts = [
    ...MARK_GUIDE_KINDS.flatMap((kind) => [kind.means, kind.words, kind.svoc, ...kind.judge]),
    ...MARK_READING_STEPS.flatMap((step) => [step.title, step.text]),
    TOPIC_SENTENCE_GUIDE.text, TOPIC_SENTENCE_GUIDE.note, ...TOPIC_SENTENCE_GUIDE.clues,
    ...Object.values(WHOLE_TEXT_ADVICE),
    ...Object.values(MARK_INSTRUCTOR_NOTES), ...MARK_STEP_INSTRUCTOR_NOTES, ...Object.values(RULE_INSTRUCTOR_NOTES),
    PARAGRAPH_READING.text, ...PARAGRAPH_READING.steps, ...PARAGRAPH_READING.cautions,
    ...Object.values(SENTENCE_ROLES).map((role) => role.text), ...Object.values(SENTENCE_ROLE_SETS).map((set) => set.guide),
    ...Object.values(READING_INSTRUCTOR_NOTES).flatMap((note) => [note.lead, note.exam, ...note.points.map(([, text]) => text), ...(note.restates ?? []).map(([, , text]) => text)]),
  ]
  let figures = 0
  for (const text of texts) {
    const parts = markTextParts(text)
    assert.equal(parts.map((part) => part.text ?? '').join('').match(GLYPH), null, text)
    figures += parts.filter((part) => part.kind).length
  }
  assert.ok(figures >= 60, `図形 ${figures}`)
  assert.deepEqual(markTextParts('but・however（▷◁）のあと').map((part) => part.kind ?? part.text), ['but・however（', 'contrast', '）のあと'])
  assert.deepEqual(markTextParts('▷と◁、⬜︎と◯').map((part) => part.kind ?? part.text), ['forward', 'と', 'reason', '、', 'summary', 'と', 'add'])
})

test('説明の文を出す所は、すべて MarkText を通す（記号の見方・読み方の型・パラグラフリーディング・ひとこと・④の解説・読む前に決めること）', () => {
  const guide = read('src/components/SvocMarkGuide.jsx')
  for (const field of ['kind.means', 'kind.words', 'line', 'kind.svoc', 'step.title', 'step.text', 'TOPIC_SENTENCE_GUIDE.text', '`・${clue}`', 'TOPIC_SENTENCE_GUIDE.note', 'guide.wholeAdvice']) {
    assert.ok(guide.includes(`<MarkText>{${field}}</MarkText>`), `記号の見方：${field}`)
  }
  // 記号の見方の札は、見本の語に図形を付けて描く（文字の記号を出さない）。
  assert.match(guide, /<MarkFigure kind=\{kind\.id\} word=\{MARK_SAMPLE_WORDS\[kind\.id\]\} \/>/)
  assert.doesNotMatch(guide, /\{kind\.symbol\}\n/)
  const parts = read('src/components/ReadingInstructorSections.jsx')
  for (const field of ['set.guide', 'SENTENCE_ROLES[role].text', 'PARAGRAPH_READING.text', 'step', 'caution', 'text']) {
    assert.ok(parts.includes(`<MarkText>{${field}}</MarkText>`), `読み方の型など：${field}`)
  }
  const svoc = read('src/components/SvocReadingGuide.jsx')
  for (const field of ['note.point', 'item.text', 'paragraph.clue', 'paragraph.summary', 'paragraph.connection', 'paragraph.strategy', 'exam']) {
    assert.ok(svoc.includes(`<MarkText>{${field}}</MarkText>`), `④の解説：${field}`)
  }
  assert.ok(read('src/screens/ReadingKeyPoints.jsx').includes('<MarkText>{note.lead}</MarkText>'))
})

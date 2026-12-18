// 小説・随筆は、評論・説明文より厳しく客観的に読む（requests/2026-12-18-gendai-reading-structure.json）。
// 利用者「小説は、現代文の読解のルールをさらに厳しく運用しなさいと読めないとされている。入念に読解して評論・説明文よりも客観的に読み解きなさい。」
// 文学的な文章の全6本（小説4・随筆2）について、③構造の図・要旨・読解の要点・問題の正解と解説を確かめる：
//   ・気持ちは本文の表現（動・言・景・情）でだけ示す（図の語句は本文のまま、要旨の気持ちはかぎかっこで本文を引く）
//   ・読み手の感じ方・推し量りの言葉を使わない（評論の検査 GENDAI_SUBJECTIVE_CUE より広い）
import test from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES, gendaiLessonKey } from '../src/data/gendai/index.js'
import { GENDAI_BEFORE_READING, GENDAI_LITERARY_GISTS, GENDAI_TYPE_GUIDES } from '../src/data/gendai/key-points.js'
import { GENDAI_BLOCK_ROLES } from '../src/data/gendai/logic-figures.js'
import { gendaiLogicFor } from '../src/lib/gendaiLogic.js'

const LITERARY = GENDAI_PASSAGES.filter((passage) => passage.kind === 'novel' || passage.kind === 'essay')
// 推し量り・読み手の感じ方の言葉（かぎかっこで本文を引いた中は除いて当てる）。
const LITERARY_STRICT_CUE = /感じた(とき|答え)|気になる|(ように|正しく)見える|いそうな|気がする|文の調子|印象(で|から)判断|だろう|でしょう|かもしれない|おそらく|きっと|たぶん|感じられ|思われ|ような気|にちがいない|に違いない/u
const outsideQuotes = (text) => `${text ?? ''}`.replace(/「[^」]*」/gu, '「」')
const passageText = (passage) => passage.sentences.map((sentence) => sentence.text).join('')

test('文学的な文章は6本（小説4・随筆2）で、全部に客観的な要旨と、読む前に決めることがある', () => {
  assert.equal(LITERARY.length, 6)
  assert.equal(LITERARY.filter((passage) => passage.kind === 'novel').length, 4)
  assert.deepEqual(Object.keys(GENDAI_LITERARY_GISTS).sort(), LITERARY.map((passage) => passage.id).sort())
})

test('要旨：気持ちと出来事の手がかりは本文をかぎかっこで引き（2か所以上、引いた言葉は本文にそのまま）、推し量りの言葉を使わない', () => {
  for (const passage of LITERARY) {
    const gist = GENDAI_LITERARY_GISTS[passage.id]
    const quotes = [...gist.matchAll(/「([^」]*)」/gu)].map((match) => match[1])
    assert.ok(quotes.length >= 2, `${passage.id}: 本文を引いた所が ${quotes.length}`)
    const text = passageText(passage)
    for (const quote of quotes) {
      const inner = quote.replace(/^「|」$/gu, '')
      assert.ok(text.includes(inner) || text.includes(`「${inner}`), `${passage.id}: 本文にない引用「${quote}」`)
    }
    const hit = outsideQuotes(gist).match(LITERARY_STRICT_CUE)
    assert.equal(hit, null, `${passage.id}: 要旨に推し量りの言葉「${hit?.[0]}」`)
  }
})

test('③構造：小説の場面は全部、本文の表現（動・言・景・情）かきっかけ（因 → 果）の印を持ち、図の語句はすべて本文のまま', () => {
  let scenes = 0
  for (const passage of LITERARY) {
    const logic = gendaiLogicFor(passage)
    assert.deepEqual(logic.errors, [], passage.id)
    for (const block of logic.blocks) {
      if (passage.kind === 'novel') {
        assert.ok(block.links.some((link) => link.kind === 'evidence' || link.kind === 'cause'), `${passage.id} 第${block.range[0]}段落〜: 表現の根拠がない`)
        scenes += 1
      }
      for (const link of block.links) {
        for (const member of link.members) assert.ok(passage.sentences[member.sentence - 1].text.includes(member.text), `${passage.id}: 「${member.text}」`)
      }
    }
    // 小説では、本文にない考え（具体と抽象のまとめ）を図にしない。
    if (passage.kind === 'novel') assert.equal(logic.links.filter((link) => link.kind === 'abstract').length, 0, `${passage.id}: 小説に具体と抽象の図`)
  }
  assert.ok(scenes >= 16, `小説の場面 ${scenes}`)
})

test('読む前に決めること・読み方の型・場面の読み方・問題の正解と解説に、推し量りの言葉を使わない（全6本）', () => {
  const texts = []
  for (const passage of LITERARY) {
    texts.push([`${passage.id} 読む前に決めること`, GENDAI_BEFORE_READING[passage.id]])
    for (const lesson of passage.lessons) {
      const key = `${passage.id}#${gendaiLessonKey(lesson)}`
      texts.push([`${key} 問題文`, lesson.question], [`${key} この本文での使い方`, lesson.how])
      if (lesson.type !== 'extract') texts.push([`${key} 正解`, lesson.choices[lesson.answer].join('／')])
    }
  }
  for (const kind of ['novel', 'essay']) texts.push([`${kind} 読み方の型`, GENDAI_TYPE_GUIDES[kind].steps.join('')])
  for (const role of ['setup', 'turn', 'change', 'ending', 'experience', 'thought']) texts.push([`役割 ${role}`, GENDAI_BLOCK_ROLES[role].how])
  const problems = texts
    .map(([where, text]) => [where, outsideQuotes(text).match(LITERARY_STRICT_CUE)?.[0]])
    .filter(([, hit]) => hit)
  assert.deepEqual(problems, [])
  assert.ok(texts.length >= 6 * 4)
})

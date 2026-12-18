// 現代文の③構造：段落のまとまりごとの構造図と、最後の要旨（requests/2026-12-18-gendai-reading-structure.json）。
// 図の語句は本文にそのままある表現だけ（台帳の語句を本文で引く）。評論・説明・随筆・実用は段落の役割・中心文・対比・具体と抽象・
// 言い換え・因果、小説は場面の区切りと、本文の表現（動・言・景・情）・きっかけ（因 → 果）・前後の比べ（A ⇔ B）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES, gendaiParagraphs } from '../src/data/gendai/index.js'
import { gendaiDiscourseMarks } from '../src/data/gendai/discourse-marks.js'
import { gendaiGistOf, gendaiLogicFor } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr, textOf } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

const NOVEL_ROLES = new Set(['setup', 'turn', 'change', 'ending'])

test('全23本・全254段落：まとまりごとに段落の範囲・役割・読み方を出し、中心文は全部・図の語句は台帳の全語句', () => {
  let paragraphs = 0
  let phrases = 0
  for (const passage of GENDAI_PASSAGES) {
    const logic = gendaiLogicFor(passage)
    const html = renderLesson(passage.id, 'svoc')
    const text = textOf(html)
    for (const block of logic.blocks) {
      const [from, to] = block.range
      assert.ok(html.includes(`data-gendai-structure-block="${from}-${to}"`), `${passage.id}: 第${from}〜${to}段落`)
      assert.ok(html.includes(`data-gendai-structure-role="${block.role}"`), `${passage.id}: 役割 ${block.role}`)
      assert.ok(text.includes(block.label), `${passage.id}: 役割の名前 ${block.label}`)
      paragraphs += to - from + 1
      // 小説は場面の役割、ほかは文章の役割。
      assert.equal(NOVEL_ROLES.has(block.role), passage.kind === 'novel', `${passage.id}: ${block.role} は${passage.kind}の役割でない`)
    }
    // 評論の中心文（段落の中心文の台帳）は全部、③に出る。
    const keys = gendaiDiscourseMarks(passage).map((item, index) => (item.key ? index + 1 : null)).filter(Boolean)
    assert.equal(count(html, '中心文・第'), keys.length, `${passage.id}: 中心文の数`)
    for (const number of keys) assert.ok(text.includes(`中心文・第${number}文`), `${passage.id}: 中心文 第${number}文`)
    // 図の語句は、台帳の全語句（同じ語句が2つの印に入るときも、それぞれの図に出す）。
    for (const link of logic.links) {
      for (const member of link.members) {
        assert.ok(passage.sentences[member.sentence - 1].text.includes(member.text), `${passage.id}: 本文にない語句「${member.text}」`)
        assert.ok(text.includes(member.text), `${passage.id}: 図に出ていない「${member.text}」`)
        phrases += 1
      }
    }
    // 印のないまとまりは、理由を出す。
    for (const block of logic.blocks) {
      if (block.links.length === 0) assert.ok(html.includes('data-gendai-structure-plain'), `${passage.id}: 第${block.range[0]}段落の理由`)
    }
    assert.equal(gendaiParagraphs(passage).length, logic.blocks.reduce((sum, block) => sum + block.range[1] - block.range[0] + 1, 0))
  }
  assert.equal(paragraphs, 254)
  assert.ok(phrases >= 850, `図の語句 ${phrases}`)
})

test('要旨は③の最後に1つ：評論・実用は国語辞書の資料と同じ要旨、小説・随筆は客観的に書いた要旨で、空欄の答えを出さない', () => {
  for (const passage of GENDAI_PASSAGES) {
    const gist = gendaiGistOf(passage)
    assert.ok(gist?.text?.length >= 40, passage.id)
    const html = renderLesson(passage.id, 'svoc')
    assert.ok(textOf(html).includes(gist.text), `${passage.id}: 要旨の文`)
    for (const blank of passage.blanks ?? []) assert.ok(!textOf(html).includes(blank.text), `${passage.id}: 空欄${blank.id}の答え「${blank.text}」が③に出ている`)
  }
})

test('図の見出しは種類ごとに1回だけ（同じ見出しを並べない）', () => {
  for (const passage of GENDAI_PASSAGES) {
    const html = renderLesson(passage.id, 'svoc')
    for (const block of html.split('data-gendai-structure-block=').slice(1)) {
      const kinds = [...block.matchAll(/data-gendai-structure-link="(\w+)"/gu)].map((match) => match[1])
      assert.equal(new Set(kinds).size, kinds.length, `${passage.id}: 見出しの重なり ${kinds.join(',')}`)
    }
  }
})

// 現代文の②本文の論理の印（対比・言い換え・具体と抽象・因果・心情の根拠）（requests/2026-12-18-gendai-reading-structure.json）。
// 確認への答え「本文の図と段落の構造図の両方」。全28本の全文を人が読んで決めた台帳 src/data/gendai/logic-figures.js を、
// 全321段落・全1419文について確かめる：語句は本文にそのままある・重ならない・空欄の答えにかからない・印のない段落には理由がある。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES, gendaiParagraphs } from '../src/data/gendai/index.js'
import { GENDAI_BLOCK_ROLES, GENDAI_LOGIC_FIGURES, GENDAI_LOGIC_KINDS } from '../src/data/gendai/logic-figures.js'
import { gendaiLogicFor } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

test('台帳は全28本にあり、全321段落・全1419文が、印か理由のどちらかで読まれている', () => {
  assert.deepEqual(Object.keys(GENDAI_LOGIC_FIGURES).sort(), GENDAI_PASSAGES.map((passage) => passage.id).sort())
  let paragraphs = 0
  let sentences = 0
  let marked = 0
  let plain = 0
  let links = 0
  for (const passage of GENDAI_PASSAGES) {
    const logic = gendaiLogicFor(passage)
    assert.deepEqual(logic.errors, [], passage.id)
    const list = gendaiParagraphs(passage)
    paragraphs += list.length
    sentences += list.flat().length
    links += logic.links.length
    for (const [index, paragraph] of list.entries()) {
      const has = paragraph.some(({ index: sentence }) => logic.marks[sentence].length > 0)
      if (has) marked += 1
      else {
        plain += 1
        assert.ok(logic.plain[index + 1]?.length >= 15, `${passage.id} 第${index + 1}段落: 印がないのに理由がない`)
      }
    }
    // まとまりは全段落を1回ずつおおい、役割は決めた名前だけ。
    const covered = logic.blocks.flatMap((block) => Array.from({ length: block.range[1] - block.range[0] + 1 }, (_, k) => block.range[0] + k))
    assert.deepEqual(covered, list.map((_, index) => index + 1), `${passage.id}: まとまりが全段落を順におおう`)
    for (const block of logic.blocks) assert.ok(GENDAI_BLOCK_ROLES[block.role], `${passage.id}: 役割 ${block.role}`)
    for (const link of logic.links) assert.ok(GENDAI_LOGIC_KINDS[link.kind], `${passage.id}: 印 ${link.kind}`)
  }
  assert.equal(paragraphs, 321)
  assert.equal(sentences, 1419)
  assert.equal(marked + plain, 321)
  assert.ok(marked >= 230, `印のある段落 ${marked}`)
  assert.ok(links >= 300, `印の組 ${links}`)
})

test('対比は A と B の両方、具体と抽象・因果は両端、言い換えは2つ以上の語句を結ぶ', () => {
  for (const passage of GENDAI_PASSAGES) {
    for (const link of gendaiLogicFor(passage).links) {
      const marks = new Set(link.members.map((member) => member.mark))
      const where = `${passage.id} ${link.kind}${link.number}`
      if (link.kind === 'contrast') assert.ok(marks.has('A') && marks.has('B'), `${where}: A と B`)
      if (link.kind === 'abstract') assert.ok(marks.has('具') && marks.has('抽'), `${where}: 具と抽`)
      if (link.kind === 'cause') assert.ok(marks.has('因') && marks.has('果'), `${where}: 因と果`)
      if (link.kind === 'restate') assert.ok(link.members.length >= 2, `${where}: 2つ以上`)
      if (link.kind === 'evidence') assert.ok(passage.kind === 'novel' || passage.kind === 'essay', `${where}: 心情の根拠は小説・随筆だけ`)
    }
  }
})

test('③構造の本文に、台帳の全語句の下線と、語句ごとに1つの札を描く（全28本）', () => {
  let ranges = 0
  for (const passage of GENDAI_PASSAGES) {
    const logic = gendaiLogicFor(passage)
    const html = renderLesson(passage.id, 'svoc')
    const expected = logic.marks.flat()
    const badges = expected.reduce((sum, range) => sum + range.labels.length, 0)
    assert.equal((html.match(/<span class="gd-logic-badges">.*?<\/span><\/span>/gu) ?? []).reduce((sum, group) => sum + count(group, 'data-gendai-logic-badge='), 0), badges, `${passage.id}: 札の数`)
    // 札の付いた語句の文字が、どれも本文の画面にある。
    for (const range of expected) {
      const label = range.labels.map((item) => item.label).join(' ')
      assert.ok(html.includes(`data-gendai-logic="${label}"`), `${passage.id}: 印「${label}」`)
    }
    ranges += expected.length
  }
  assert.ok(ranges >= 700, `印の語句 ${ranges}`)
})

// 利用者「記号の幅は最大4文字を目安にしなさい。」（requests/2026-12-18-gendai-badge-max-4.json）。
// 1つの語句に付く札（印と組の番号）を合わせて4文字以内。同じ語句に印が3つ重なると超えるので、台帳で2つまでにする。
test('③構造の本文の札は、1つの語句に付く札を合わせて4文字以内（全28本・全部の札）', () => {
  let groups = 0
  const over = []
  for (const passage of GENDAI_PASSAGES) {
    for (const [index, list] of gendaiLogicFor(passage).marks.entries()) {
      for (const range of list) {
        const text = range.labels.map((label) => label.label).join('')
        if ([...text].length > 4) over.push(`${passage.id} 第${index + 1}文「${passage.sentences[index].text.slice(range.start, range.end)}」: ${text}`)
        groups += 1
      }
    }
  }
  assert.deepEqual(over, [])
  assert.ok(groups >= 770, `札 ${groups}`)
})

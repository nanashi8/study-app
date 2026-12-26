// 現代文の③構造の読み取り方の台帳（requests/2026-12-26-gendai-plain-text-structure.json）。
// 利用者「構造は読解として、どういうことが読み取れるか現代文のルールに沿った筆者の主張の読み取り方等をさらに改善」。
// 全23本の全まとまりと、主張（小説は変化）へのたどり方を1件ずつ確かめ、③構造の画面に全部出ることを描いて確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES, GENDAI_RULES_BY_ID } from '../src/data/gendai/index.js'
import { GENDAI_STRUCTURE_READINGS } from '../src/data/gendai/structure-readings.js'
import { gendaiLogicFor } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

// 本文に書かれていないこととして引く言葉（「〜とは言っていない」の中身）と、接続語の形を示す言葉。
const NOT_IN_TEXT = new Set([
  '記録は悪い', '昔に戻るべきだ', 'すべて直すべきだ', '時計の時間を捨てよ', 'わかりやすい説明は要らない',
])
const LITERARY_CUE = /感じた(とき|答え)|気になる|(ように|正しく)見える|いそうな|気がする|文の調子|印象(で|から)判断|だろう|でしょう|かもしれない|おそらく|きっと|たぶん|感じられ|思われ|ような気|にちがいない|に違いない/u
const outsideQuotes = (text) => text.replace(/「[^」]*」/gu, '「」')
const itemsOf = (passage) => {
  const readings = GENDAI_STRUCTURE_READINGS[passage.id]
  return [
    ...readings.blocks.flatMap((block, index) => [[`${passage.id} まとまり${index + 1} 読み方`, block.how, block.rule], [`${passage.id} まとまり${index + 1} 読み取れること`, block.get, block.rule]]),
    ...readings.claim.map((step, index) => [`${passage.id} たどり方${index + 1}`, step.text, step.rule]),
  ]
}

test('全23本・131まとまり：読み方と読み取れることが全部にあり、ルールは文章の種類とコースに合う', () => {
  assert.deepEqual(Object.keys(GENDAI_STRUCTURE_READINGS).sort(), GENDAI_PASSAGES.map((passage) => passage.id).sort())
  let blocks = 0
  const problems = []
  for (const passage of GENDAI_PASSAGES) {
    const readings = GENDAI_STRUCTURE_READINGS[passage.id]
    assert.equal(readings.blocks.length, gendaiLogicFor(passage).blocks.length, `${passage.id}: まとまりの数`)
    assert.ok(readings.claim.length >= 3, `${passage.id}: たどり方`)
    blocks += readings.blocks.length
    for (const [where, text, ruleId] of itemsOf(passage)) {
      const rule = GENDAI_RULES_BY_ID[ruleId]
      if (!rule) problems.push(`${where}: ルール ${ruleId} がない`)
      else {
        if (!rule.kinds.includes(passage.kind)) problems.push(`${where}: ${ruleId} は ${passage.kind} のルールでない`)
        if (!rule.courses.includes(passage.course)) problems.push(`${where}: ${ruleId} は ${passage.course} のルールでない`)
      }
      if (text.length < 20) problems.push(`${where}: 短すぎる`)
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(blocks, 131)
})

test('かぎかっこの引用は本文のまま、空欄の答えは出さず、小説・随筆に推し量りの言葉を使わない', () => {
  const problems = []
  for (const passage of GENDAI_PASSAGES) {
    const source = `${passage.title}\n${passage.sentences.map((sentence) => sentence.text).join('')}`
    for (const [where, text] of itemsOf(passage)) {
      for (const [, quote] of text.matchAll(/「([^」]*)」/gu)) {
        if (NOT_IN_TEXT.has(quote)) continue
        for (const part of quote.replace(/『/gu, '「').replace(/』/gu, '」').split('〜')) {
          if (part && !source.includes(part) && !source.includes(part.replace(/[。、]$/u, ''))) problems.push(`${where}: 本文にない引用「${part}」`)
        }
      }
      for (const blank of passage.blanks ?? []) if (text.includes(blank.text)) problems.push(`${where}: 空欄の答え「${blank.text}」`)
      if (passage.kind === 'novel' || passage.kind === 'essay') {
        const hit = outsideQuotes(text).match(LITERARY_CUE)
        if (hit) problems.push(`${where}: 推し量りの言葉「${hit[0]}」`)
      }
    }
    if (passage.kind === 'novel') {
      GENDAI_STRUCTURE_READINGS[passage.id].blocks.forEach((block, index) => {
        if (!/「/u.test(block.how + block.get)) problems.push(`${passage.id} まとまり${index + 1}: 本文の表現を引いていない`)
      })
    }
  }
  assert.deepEqual(problems, [])
})

test('読み方の言葉は、現代文の言葉の決まり（マーク・捉える・主張・指示語など）にそろえる（全件）', () => {
  // tests/gendai-culture-rule.test.mjs がルールと図に当てる決まりと同じ。
  const banned = /(?<![目矢])印(?![刷象])|記号|題名|言いたいこと|つか[まみむめもん]|とらえ|くり返|言いかえ|言い替え|置き換え|心情|つなぐ言葉|つなぎの語|指す言葉|書き手|作者|問い方/u
  const problems = GENDAI_PASSAGES.flatMap(itemsOf)
    .map(([where, text]) => [where, text.replace(/「[^」]*」|『[^』]*』/gu, '').match(banned)?.[0]])
    .filter(([, hit]) => hit)
  assert.deepEqual(problems, [])
})

test('③構造の画面に、全まとまりの読み取り方と、要旨の前の主張のつかみ方を出す（全23本）', () => {
  for (const passage of GENDAI_PASSAGES) {
    const readings = GENDAI_STRUCTURE_READINGS[passage.id]
    const html = renderLesson(passage.id, 'svoc')
    assert.equal(count(html, 'data-gendai-block-reading='), readings.blocks.length, passage.id)
    assert.equal(count(html, 'data-gendai-block-reading-get'), readings.blocks.length, passage.id)
    assert.ok(html.includes(`data-gendai-claim-steps="${readings.claim.length}"`), passage.id)
    assert.ok(html.indexOf('data-gendai-claim-steps=') < html.indexOf('data-gendai-gist='), `${passage.id}: 要旨の前`)
  }
})

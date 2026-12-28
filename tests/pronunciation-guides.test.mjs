// 発音のしくみ（台帳 src/data/pronunciation-guides.js）の全語を確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PRONUNCIATION_GUIDES, PRONUNCIATION_GUIDE_TYPES, pronunciationGuideFor, sameTypeGuideIds } from '../src/data/pronunciation-guides.js'
import { getWord } from '../src/data/vocab.js'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const entries = Object.entries(PRONUNCIATION_GUIDES)

test('載せた語は39語で、6つの型すべてに2語以上ある', () => {
  assert.equal(entries.length, 39)
  for (const type of Object.keys(PRONUNCIATION_GUIDE_TYPES)) {
    assert.ok(entries.filter(([, guide]) => guide.type === type).length >= 2, type)
  }
})

test('型の解説はすべての欄が書いてある', () => {
  for (const [type, info] of Object.entries(PRONUNCIATION_GUIDE_TYPES)) {
    for (const key of ['label', 'what', 'why', 'tip']) assert.ok(info[key]?.length > 0, `${type}.${key}`)
  }
})

test('全語：見出し語にあり、つづり・音節・強勢・説明がそろう', () => {
  for (const [id, guide] of entries) {
    const word = getWord(id)
    assert.ok(word, `${id} が見出し語にない`)
    assert.ok(PRONUNCIATION_GUIDE_TYPES[guide.type], `${id} の型`)
    // [ ] を外すとつづりに戻る
    assert.equal(guide.marked.replace(/[[\]]/g, ''), word.word, `${id} の marked`)
    // 音節をつなぐと、言わない文字を消したつづりになる
    assert.equal(guide.beats.map(([text]) => text).join(''), guide.marked.replace(/\[[^\]]*\]/g, ''), `${id} の beats`)
    // いちばん強い音節がちょうど1つ
    assert.equal(guide.beats.filter(([, stress]) => stress === 1).length, 1, `${id} の強勢`)
    for (const [, stress] of guide.beats) assert.ok([0, 1, 2].includes(stress), `${id} の強さ ${stress}`)
    assert.ok(guide.note?.length > 0, `${id} の説明`)
    if (guide.spoken) assert.match(guide.spoken, /^\/.+\/$/, `${id} の spoken`)
    // 言わない音・読まない文字の型は、つづりに言わない文字の印がある
    if (['dropSyllable', 'silent', 'dropConsonant'].includes(guide.type)) assert.match(guide.marked, /\[/, `${id} に言わない文字の印がない`)
    if (guide.pair) {
      assert.ok(PRONUNCIATION_GUIDES[guide.pair], `${id} の pair`)
      assert.equal(PRONUNCIATION_GUIDES[guide.pair].pair, id, `${id} の pair が互いを指さない`)
    }
    assert.ok(pronunciationGuideFor(word), `${id} の欄が出ない`)
    for (const other of sameTypeGuideIds(id)) assert.ok(getWord(other), `${id} の同じ型の語 ${other}`)
  }
})

test('自作単語と台帳にない語には欄を出さない', () => {
  assert.equal(pronunciationGuideFor({ id: 'listen', word: 'listen', custom: true }), null)
  assert.equal(pronunciationGuideFor(getWord('book')), null)
})

test('単語カードの開いた面に欄を置く', () => {
  const card = readFileSync(new URL('../src/components/WordStudyCard.jsx', import.meta.url), 'utf8')
  assert.match(card, /<PronunciationGuide key=\{`pronunciation-\$\{word\.id\}`\} word=\{word\} onWord=\{openWord\} \/>/)
})

test('品詞で強勢が変わる5語は、名詞と動詞の両方の図を並べる', () => {
  const verbs = entries.filter(([, guide]) => guide.type === 'nounVerb')
  assert.equal(verbs.length, 5)
  for (const [id, guide] of verbs) {
    assert.deepEqual(guide.forms.map(([pos]) => pos), ['名詞', '動詞'], id)
    for (const [, meaning, beats] of guide.forms) {
      assert.ok(meaning, id)
      assert.equal(beats.map(([text]) => text).join(''), id)
      assert.equal(beats.filter(([, stress]) => stress === 1).length, 1, id)
    }
    // 名詞は前、動詞は後ろが強い。見出しの品詞の図は beats と同じ。
    assert.equal(guide.forms[0][2][0][1], 1, id)
    assert.equal(guide.forms[1][2].at(-1)[1], 1, id)
    assert.deepEqual(guide.forms[getWord(id).pos === '名' ? 0 : 1][2], guide.beats, id)
  }
  assert.ok(entries.every(([, guide]) => guide.type === 'nounVerb' || !guide.forms))
})

test('説明の食い違いがない：文に書いた音節の区切りは図と同じで、t を読む人もいる often がある型を「いつも読まない」と書かない', () => {
  let checked = 0
  for (const [id, guide] of entries) {
    for (const [split] of guide.note.matchAll(/[A-Za-z]+(?:-[A-Za-z]+)+(?= の\d音節)/g)) {
      assert.equal(split, guide.beats.map(([text]) => text).join('-'), id)
      checked += 1
    }
    for (const [, count] of guide.note.matchAll(/(?<!つづりは)(\d)音節で/g)) if (!/こともあります/.test(guide.note)) assert.equal(Number(count), guide.beats.length, id)
  }
  assert.ok(checked >= 5, `${checked}語`)
  assert.doesNotMatch(PRONUNCIATION_GUIDE_TYPES.silent.what, /いつも読まない/)
})

test('全39語：最初は図と語の説明だけを見せ、型の解説は押すまで出さない', async () => {
  const vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false } })
  try {
    const { PronunciationGuide } = await vite.ssrLoadModule('/src/components/PronunciationGuide.jsx')
    for (const [id, guide] of entries) {
      const html = renderToStaticMarkup(React.createElement(PronunciationGuide, { word: getWord(id) }))
      assert.ok(html.includes(guide.note), id)
      assert.match(html, /aria-expanded="false"/, id)
      assert.doesNotMatch(html, /data-pronunciation-type-text|何が起きるか|同じ型の語/, id)
      const figures = html.split('data-pronunciation-beats').length - 1
      assert.equal(figures, guide.pair || guide.forms ? 2 : 1, id)
    }
  } finally {
    await vite.close()
  }
})

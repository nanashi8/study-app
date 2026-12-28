// 長文の②語句の段で、熟語は語の下線を曲線でつないでまとまりに見せ、熟語の意味は下線の下に1つだけ出す
// （requests/2026-12-15-reading-phrase-arc-gloss.json、試作）。
// 2026-12-15 利用者：熟語は線を曲線でつないで、まとまりで意味を成しているように見えるようにして、熟語のどれかで意味を出したら、
// 下線の下に意味を熟語の意味を一つしか出さないようにしたものを試作しなさい。
// 長文の熟語の台帳（READING_PHRASE_TAPS）の全件について、熟語のどの語を押しても、画面と同じ部品（TapWords）が
// 最初の語から最後の語までを1つのまとまりにし、熟語の語に印を付け、熟語の意味を1つだけ出すことを描いて確かめる。
// 曲線の形と、押して開く・閉じる動きは tests/reading-layered-views-swipe.test.mjs が代表（続いた熟語・間に語が入る熟語）を開いて確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const count = (html, attr) => (html.match(new RegExp(`${attr}(?=[=\\s>])`, 'g')) || []).length

let vite
let m
let sentencesOf

before(async () => {
  vite = await createServer({ root: ROOT, configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  const load = (path) => vite.ssrLoadModule(path)
  m = {
    ...(await load('/src/components/LayeredReadingText.jsx')),
    ...(await load('/src/data/passages.js')),
    ...(await load('/src/data/basic-reading/index.js')),
    ...(await load('/src/data/public-domain-literature.js')),
    ...(await load('/src/data/literature-sentences.js')),
    ...(await load('/src/data/reading-phrase-taps.js')),
    ...(await load('/src/lib/text.js')),
    ...(await load('/src/lib/writingExamLayers.js')),
  }
  const byId = new Map([
    ...m.ALL_PASSAGES.map((passage) => [passage.id, passage.sentences]),
    ...m.BASIC_READING_PASSAGES.map((passage) => [passage.id, passage.sentences]),
  ])
  // 英作文の問題文（writing:<課題>）の当たりは、2語以上で1つの名詞になる語の並び（requests/2026-12-17-compound-noun-gloss.json）。
  // 画面と同じく、印つきの英文から印の記号を外した文で描く。
  const writing = (id) => m.writingExamReading(id.slice('writing:'.length)).map((unit) => ({ en: (unit.display ?? unit.en).replace(/\[\[([^|\]]*)\|([^\]]+)\]\]/gu, '$2') }))
  sentencesOf = (id) => (id.startsWith('writing:') ? writing(id) : byId.get(id) ?? m.literatureSentences(m.getLiteratureWork(id)))
})

after(async () => {
  await vite?.close()
})

test('熟語の全件で、どの語を押しても、最初から最後の語までが1つのまとまりになり、熟語の意味は1つだけ出る', () => {
  const problems = []
  let phrases = 0
  let gapped = 0
  let taps = 0
  for (const [id, byNumber] of Object.entries(m.READING_PHRASE_TAPS)) {
    const sentences = sentencesOf(id)
    for (const [number, list] of Object.entries(byNumber)) {
      const sentence = sentences[Number(number) - 1]
      const words = m.tokenize(sentence.en).filter((token) => token.word).length
      for (const [, phrase, , indices] of list) {
        phrases += 1
        if (indices.some((value, order) => order && value !== indices[order - 1] + 1)) gapped += 1
        for (const wordIndex of indices) {
          taps += 1
          // 画面で押したときと同じく、その語を含むいちばん長い熟語を開く。
          const opened = m.readingPhraseAt(id, Number(number) - 1, wordIndex)
          const where = `${id}#${number} ${phrase}（${wordIndex}語目）`
          if (!opened?.meaning) { problems.push(`${where}：熟語の意味がない`); continue }
          if (Math.max(...opened.indices) >= words) { problems.push(`${where}：熟語の語が文の外`); continue }
          const html = renderToStaticMarkup(React.createElement(m.TapWords, {
            text: sentence.en,
            onWord() {},
            glossFor: [{ indices: opened.indices, gloss: opened.meaning, phrase: true }],
          }))
          if (count(html, 'data-reading-phrase-group') !== 1) problems.push(`${where}：まとまりが1つでない`)
          if (count(html, 'data-reading-word-gloss') !== 1) problems.push(`${where}：意味が1つでない`)
          if (count(html, 'data-reading-phrase-word') !== opened.indices.length) problems.push(`${where}：印を付けた語の数`)
          if (!html.includes(opened.meaning.replace(/&/g, '&amp;'))) problems.push(`${where}：熟語の意味が出ない`)
          // まとまりの中の語は、最初の語から最後の語まで（間の語も含む）。
          const group = html.slice(html.indexOf('data-reading-phrase-group'))
          const inGroup = count(group.slice(0, group.indexOf('data-reading-phrase-gloss')), 'data-reading-word')
          const span = Math.max(...opened.indices) - Math.min(...opened.indices) + 1
          if (inGroup < span) problems.push(`${where}：まとまりの語 ${inGroup} < ${span}`)
          // 下線（太さ3）と、語と語をつなぐ曲線（太さ2。下線より細く。requests/2026-12-15-phrase-arc-thinner.json）は別の線。
          const widths = (selector) => [...html.matchAll(new RegExp(`<path[^>]*${selector}[^>]*>`, 'g'))].map((m) => Number(m[0].match(/stroke-width="([\d.]+)"/)?.[1]))
          const [line] = widths('data-reading-phrase-underline')
          const [arc] = widths('data-reading-phrase-arc')
          if (!(arc < line)) problems.push(`${where}：曲線の太さ ${arc} が下線 ${line} より細くない`)
        }
      }
    }
  }
  assert.deepEqual(problems, [])
  // 2026-12-15、ライクロフトの私記の熟語の当たり52件（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-17、2語以上で1つの名詞になる語の並び749件（中学校・高校など）を熟語の表に入れ、熟語の当たりの取り違え2件
  // （at a high school・Each region of）を外した（requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、熟語の当たりの取り違え6件を外した（「そこの」の there・kinds of・Thank you for・compare with・am going to Egypt の2件。
  // requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(phrases, 1881 + 52 + 749 - 2 - 3 + 110 - 6 + 22)
  // 2026-12-15：間に語が入る熟語 362件。同じ日、have a cold の a などを熟語の語に入れて、間が埋まった熟語が減り 335件
  // （requests/2026-12-15-phrase-arc-article-gap.json）。
  // 2026-12-15、ライクロフトの私記で間に語が入る熟語10件（regard it as・ask him to・owe a letter to など）。
  // 2026-12-17、間に語が入る熟語の取り違え2件（at a high school の at school・Each region of の each of）を外した。
  // 2026-12-28、熟語の語に入れた be 動詞と熟語の間に副詞・not が入るもの（was not good at・are also sensitive to など）で +23（同じ依頼）。
  // 2026-12-28、そのうち間に語が入る2か所（are not good at・from one flower to）（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(gapped, 335 + 10 - 2 + 13 + 23 + 2)
  assert.ok(taps > 3000, `押した語 ${taps}`)
})

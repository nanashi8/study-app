// 長文の②語句の段で、下線の下の意味の位置（下線から意味までの距離）を、1語と熟語・働きのまとまりでそろえる
// （requests/2026-12-17-reading-gloss-gap.json）。
// 2026-12-17 利用者：下線部の下の訳の位置、下線部から和訳までの距離がずれる場合がある。
// 測ると、1語の意味は下線から 4.5px、熟語・働きの印・不定詞のまとまりは 17.5px 離れていた（まとまりの行だけ行の高さが広く、
// 下に余白も取っていた）。今は熟語の語も1語と同じ枠（同じ太さの下線の場所）にし、意味は1語と同じ形で、最後の行の下線のすぐ下に置く。
// ここでは、長文の熟語の台帳の全件と、1語の意味を、画面と同じ部品（TapWords）で描き、語の枠と意味の形が1語と同じことを確かめる。
// 描いた位置（距離・真ん中・下線の高さ・曲線が意味にかからない）は tests/reading-layered-views-swipe.test.mjs が、
// 1語・続いた熟語・間に語が入る熟語・行を折り返す熟語・働きの印・不定詞のまとまりを実際のブラウザで開いて測る。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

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

const classesOf = (html, attr) => [...html.matchAll(new RegExp(`<span[^>]*class="([^"]*)"[^>]*${attr}(?=[=\\s>])`, 'g'))].map((match) => match[1].split(/\s+/))
const draw = (text, glossFor) => renderToStaticMarkup(React.createElement(m.TapWords, { text, onWord() {}, glossFor }))

test('熟語の全件で、熟語の語の枠と意味の形が1語と同じ（下線の太さの場所・意味の上の余白・文字）', () => {
  // 1語の形（基準）：語の枠と意味。
  const single = draw('Plants need water.', [{ indices: [1], gloss: '必要とする', phrase: false }])
  const [singleWord] = classesOf(single, 'data-reading-word-underline')
  const [singleGloss] = classesOf(single, 'data-reading-word-gloss')
  assert.ok(singleWord.includes('border-b-[3px]') && singleWord.includes('border-brand-500'), '1語は太さ3の下線')
  assert.ok(singleGloss.includes('pt-1'), '1語の意味の上の余白')
  const sameFace = (classes) => singleWord.filter((name) => name !== 'border-brand-500').every((name) => classes.includes(name))

  const problems = []
  let phrases = 0
  let words = 0
  for (const [id, byNumber] of Object.entries(m.READING_PHRASE_TAPS)) {
    const sentences = sentencesOf(id)
    for (const [number, list] of Object.entries(byNumber)) {
      const sentence = sentences[Number(number) - 1]
      for (const [, phrase, meaning, indices] of list) {
        phrases += 1
        const where = `${id}#${number} ${phrase}`
        const html = draw(sentence.en, [{ indices, gloss: meaning, phrase: true }])
        const faces = classesOf(html, 'data-reading-word-underline')
        words += faces.length
        if (faces.length !== indices.length) problems.push(`${where}：下線の場所を空けた語 ${faces.length} ≠ ${indices.length}`)
        // 熟語の語は1語と同じ枠（太さ3の下線の場所）で、線は枠の色でなく曲線と同じ SVG で引く（色は透明）。
        for (const classes of faces) {
          if (!sameFace(classes) || !classes.includes('border-transparent')) problems.push(`${where}：語の枠が1語と違う ${classes.join(' ')}`)
        }
        const glosses = classesOf(html, 'data-reading-word-gloss')
        if (glosses.length !== 1) { problems.push(`${where}：意味が ${glosses.length}`); continue }
        // 意味は1語と同じ形（上の余白・文字の大きさ・太さ・色）。余白を足したり行の高さを変えたりしない。
        if (!singleGloss.every((name) => glosses[0].includes(name))) problems.push(`${where}：意味の形が1語と違う ${glosses[0].join(' ')}`)
        if (glosses[0].some((name) => /^(?:pt|mt|pb|mb|py|my|leading)-/.test(name) && !singleGloss.includes(name))) problems.push(`${where}：意味に1語にない余白 ${glosses[0].join(' ')}`)
        // まとまりの行に、意味を下へ押し下げる余白（pb-）を付けない。
        const row = html.match(/data-reading-phrase-group[^>]*>\s*<span class="([^"]*)"/)?.[1] ?? ''
        if (/\bpb-/.test(row)) problems.push(`${where}：まとまりの行の下に余白 ${row}`)
      }
    }
  }
  assert.deepEqual(problems.slice(0, 40), [])
  assert.equal(problems.length, 0)
  // 熟語の数（件数の固定値は tests/reading-phrase-arc-gloss.test.mjs が持つ）。
  assert.ok(phrases > 1800, `熟語 ${phrases}`)
  assert.ok(words > 3000, `熟語の語 ${words}`)
})

// 現代文の本文のつなぎの語の記号と強調・筆者の主張の波線（依頼台帳 requests/2026-12-11-gendai-discourse-marks.json の marks-all-sentences）。
// 全28本・1419文で、候補の辞書に当たった語のすべてに、人が読んで決めた台帳の行（記号・波線・付けない理由）があることを確かめる。
//   記号 … ▷◁ 逆接・▷ 順接・◁ 理由（〜からだ）・⬜︎ 説明・要約・◯ 並列・追加。（） … 例示の文を大きい括弧で括る。
//   波 … 強調・筆者の主張の波線。外 … 付けない（理由つき）。
//   英語の長文と同じく、例示（たとえば）は図形を付けず括弧だけ、逆接の図形は話の流れが変わる語だけ（むしろ・かえって・ただし は外す）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GENDAI_PASSAGES, gendaiSentenceParts } from '../src/data/gendai/index.js'
import {
  GENDAI_MARK_SYMBOLS,
  gendaiDiscourseMarks,
  gendaiMarkCandidates,
  parseLedgerRow,
  splitWithDiscourseMarks,
} from '../src/data/gendai/discourse-marks.js'
import { GENDAI_DISCOURSE_LEDGER } from '../src/data/gendai/discourse-marks-ledger.js'
import { buildLedger } from '../scripts/gendai-discourse-ledger.mjs'

const rowKey = (row) => `${row.sentence}:${row.word}#${row.nth}`

test('gendai-dm: 母集団は現代文の全本文28本・1419文', () => {
  assert.equal(GENDAI_PASSAGES.length, 28)
  assert.equal(GENDAI_PASSAGES.reduce((sum, passage) => sum + passage.sentences.length, 0), 1419)
  assert.deepEqual(Object.keys(GENDAI_DISCOURSE_LEDGER).sort(), GENDAI_PASSAGES.map((passage) => passage.id).sort())
})

test('gendai-dm: 辞書に当たった候補のすべてに台帳の行がちょうど1つあり、台帳の行はすべて本文の語に当たる', () => {
  const problems = []
  let candidates = 0
  for (const passage of GENDAI_PASSAGES) {
    const rows = GENDAI_DISCOURSE_LEDGER[passage.id].map(parseLedgerRow)
    const keys = rows.map(rowKey)
    const seen = new Set()
    for (const [index, key] of keys.entries()) {
      if (seen.has(key)) problems.push(`${passage.id} ${GENDAI_DISCOURSE_LEDGER[passage.id][index]}：同じ語の行が2つある`)
      seen.add(key)
    }
    passage.sentences.forEach((sentence, index) => {
      for (const candidate of gendaiMarkCandidates(sentence.text)) {
        candidates += 1
        const key = `${index}:${candidate.text}#${candidate.nth}`
        if (!seen.has(key)) problems.push(`${passage.id} 第${index + 1}文「${candidate.text}」：台帳の行がない（${sentence.text}）`)
      }
    })
    for (const [index, row] of rows.entries()) {
      const raw = GENDAI_DISCOURSE_LEDGER[passage.id][index]
      const text = passage.sentences[row.sentence]?.text
      if (!text) { problems.push(`${passage.id} ${raw}：文の番号が本文にない`); continue }
      let at = -1
      for (let k = 0; k < row.nth; k += 1) at = text.indexOf(row.word, at + 1)
      if (at < 0) problems.push(`${passage.id} ${raw}：語が文にない`)
      if (!row.kind) problems.push(`${passage.id} ${raw}：記号が ${Object.keys(GENDAI_MARK_SYMBOLS).join('・')}・外 のどれでもない`)
      if (row.kind === 'skip' && row.note.length < 8) problems.push(`${passage.id} ${raw}：付けない理由がない`)
      if (row.kind === 'claim' && row.note && !text.includes(row.note)) problems.push(`${passage.id} ${raw}：波線の始まりの語が文にない`)
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(candidates, 654)
})

test('gendai-dm: 台帳は道具（判断の表）から書き出したものと同じ', () => {
  const { ledger } = buildLedger()
  assert.deepEqual(JSON.parse(JSON.stringify(GENDAI_DISCOURSE_LEDGER)), ledger)
})

test('gendai-dm: 記号・波線の数（読んだ判断が変わったら、この数を確かめて直す）', () => {
  const counts = {}
  for (const rows of Object.values(GENDAI_DISCOURSE_LEDGER)) {
    for (const raw of rows) {
      const { symbol } = parseLedgerRow(raw)
      counts[symbol] = (counts[symbol] ?? 0) + 1
    }
  }
  assert.deepEqual(counts, { '▷◁': 77, '▷': 25, '◁': 26, '⬜︎': 15, '◯': 58, '（）': 13, '波': 169, '外': 274 })
})

test('gendai-dm: 例示（たとえば・例えば）は図形を付けず文を括弧で括り、逆接の図形は むしろ・かえって・ただし に付けない', () => {
  const problems = []
  let examples = 0
  for (const passage of GENDAI_PASSAGES) {
    const sentences = gendaiDiscourseMarks(passage)
    for (const row of GENDAI_DISCOURSE_LEDGER[passage.id].map(parseLedgerRow)) {
      if (/^(たとえば|例えば)$/.test(row.word) && row.symbol !== '（）') problems.push(`${passage.id} 第${row.sentence + 1}文「${row.word}」が ${row.symbol}`)
      if (/^(むしろ|かえって|ただし)$/.test(row.word) && row.symbol !== '外') problems.push(`${passage.id} 第${row.sentence + 1}文「${row.word}」が ${row.symbol}`)
      if (row.symbol === '（）') {
        examples += 1
        if (!sentences[row.sentence].example) problems.push(`${passage.id} 第${row.sentence + 1}文：括弧にならない`)
        if (sentences[row.sentence].marks.some((mark) => mark.kind === 'example')) problems.push(`${passage.id} 第${row.sentence + 1}文：例示に図形がある`)
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(examples, 13)
})

test('gendai-dm: もちろん・たしかに・確かに は文の中もすべて読み、強調なら波線・譲歩の前置きなら付けない（2026-12-11「強調されていれば波線」）', () => {
  const found = []
  for (const passage of GENDAI_PASSAGES) {
    const rows = GENDAI_DISCOURSE_LEDGER[passage.id].map(parseLedgerRow)
    const sentences = gendaiDiscourseMarks(passage)
    passage.sentences.forEach((sentence, index) => {
      for (const match of sentence.text.matchAll(/もちろん|たしかに|確かに/gu)) {
        const nth = sentence.text.slice(0, match.index).split(match[0]).length
        const row = rows.find((item) => item.sentence === index && item.word === match[0] && item.nth === nth)
        found.push(`${passage.id} ${index + 1}:${match[0]}:${row?.symbol ?? 'なし'}`)
        if (row?.symbol === '波') {
          const wavy = sentences[index].wavy
          assert.ok(wavy && wavy.start <= match.index && match.index < wavy.end, `${passage.id} 第${index + 1}文：波線が「${match[0]}」にかからない`)
        }
        if (row && row.symbol !== '波') assert.equal(row.symbol, '外', `${passage.id} 第${index + 1}文：記号を付けている`)
      }
    })
  }
  assert.deepEqual(found.filter((item) => item.endsWith(':なし')), [])
  assert.equal(found.length, 13)
  assert.deepEqual(found.filter((item) => item.endsWith(':波')), ['gd_ct_mitate 52:たしかに:波', 'gd_pv_dougu 17:確かに:波'])
})

test('gendai-dm: 小説には波線を引かない（強調の言い方があっても筆者の主張ではない）', () => {
  for (const passage of GENDAI_PASSAGES.filter((item) => item.kind === 'novel')) {
    const claims = GENDAI_DISCOURSE_LEDGER[passage.id].map(parseLedgerRow).filter((row) => row.kind === 'claim')
    assert.deepEqual(claims.map((row) => row.word), [], passage.id)
  }
})

test('gendai-dm: 全1419文で、記号・波線で切った部品をつなぐと文に戻り、記号は空欄（答える前に隠す語）にかからない', () => {
  const problems = []
  let marks = 0
  let wavy = 0
  for (const passage of GENDAI_PASSAGES) {
    const sentences = gendaiDiscourseMarks(passage)
    passage.sentences.forEach((sentence, index) => {
      const parts = gendaiSentenceParts(passage, index)
      const split = splitWithDiscourseMarks(parts, sentences[index])
      const joined = split.flat().map((piece) => piece.text).join('')
      if (joined !== sentence.text) problems.push(`${passage.id} 第${index + 1}文：部品をつないでも文に戻らない`)
      for (const mark of sentences[index].marks) {
        marks += 1
        const blank = (passage.blanks ?? []).find((item) => item.sentence === index)
        if (blank) {
          const start = sentence.text.indexOf(blank.text)
          if (mark.start < start + blank.text.length && start < mark.end) problems.push(`${passage.id} 第${index + 1}文：記号が空欄にかかる`)
        }
      }
      const range = sentences[index].wavy
      if (range) {
        wavy += 1
        if (!(range.start >= 0 && range.end > range.start && range.end <= sentence.text.length)) problems.push(`${passage.id} 第${index + 1}文：波線の範囲がおかしい`)
      }
      // 図形の語どうしは重ならない
      sentences[index].marks.forEach((mark, k) => {
        const next = sentences[index].marks[k + 1]
        if (next && next.start < mark.end) problems.push(`${passage.id} 第${index + 1}文：記号の語が重なる`)
      })
    })
  }
  assert.deepEqual(problems, [])
  // 2026-12-26、問いの「か」の◇ 24か所を足した（requests/2026-12-26-question-diamond-mark.json）
  assert.equal(marks, 201 + 39)
  // 2026-12-13、評論のキーセンテンス106文にも波線を引くことにして、波線の文が 113 から 159 になった（requests/2026-12-13-key-sentence-red.json）
  assert.equal(wavy, 209)
})

test('gendai-dm: 画面は台帳から描き、図形の形・大きさは英語の長文の④文型と同じ', () => {
  const screen = readFileSync(new URL('../src/screens/GendaiLesson.jsx', import.meta.url), 'utf8')
  // 2026-12-18 から、②本文では論理の印と押せる語の層も同じ区切りで渡す（requests/2026-12-18-gendai-reading-structure.json）。
  assert.match(screen, /splitWithDiscourseMarks\(parts, gendaiDiscourseMarks\(passage\)\[index\], /)
  assert.match(screen, /drawDiscourseMarks\(box\)/)
  // 2026-12-26 から、マークを書きこんだ本文は③構造にあり、図形の層も③の部品が置く（requests/2026-12-26-gendai-plain-text-structure.json）。
  assert.match(readFileSync(new URL('../src/components/GendaiReadingParts.jsx', import.meta.url), 'utf8'), /data-dm-overlay=""/)
  const draw = readFileSync(new URL('../src/lib/discourseMarkDraw.js', import.meta.url), 'utf8')
  const nested = readFileSync(new URL('../src/components/NestedRoleSentence.jsx', import.meta.url), 'utf8')
  for (const kind of ['forward', 'contrast', 'reason', 'summary', 'add', 'question']) {
    const line = draw.split('\n').find((item) => item.trim().startsWith(`${kind}:`))
    assert.ok(line && nested.includes(line.trim()), `${kind} の形が英語の長文と違う`)
  }
  for (const rule of ['row.size * 0.75', 'row.size * 1.5', "replaceChildren()"]) {
    assert.ok(draw.includes(rule) && nested.includes(rule), rule)
  }
})

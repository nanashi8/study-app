// 英語の長文の④文型の、問題提起・問いかけの◇（requests/2026-12-26-question-diamond-mark.json の english-question-marks）。
// 2026-12-26 利用者「英語長文の同様の表現も同じようにマークするようにしなさい。」
// 確認への答え：文末の「?」だけ／文の中の問いは問題提起のものに付ける／会話・お知らせのふつうの質問には付けない。
// 全119本・3,236文の候補に判断があることと、④文型を描いた HTML で◇が「?」の1字か問いの語だけを囲むことを全件で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import {
  MARKS, buildQuestionLedger, isQuestionCandidate, questionLedgerJson, questionModule, readQuestionLedger, readQuestionModule,
} from '../scripts/english-question-marks.mjs'
import { englishReadingTextsWithAnalyses } from '../scripts/lib/english-reading-sentences.mjs'
import { discourseMarks } from '../src/lib/discourse-markers.js'

let vite
let NestedRoleSentence
let texts
before(async () => {
  texts = await englishReadingTextsWithAnalyses()
  vite = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } })
  NestedRoleSentence = (await vite.ssrLoadModule('/src/components/NestedRoleSentence.jsx')).NestedRoleSentence
})
after(async () => { await vite?.close() })

test('全119本・3,236文の候補の1文ずつに、◇か付けない理由があり、台帳と画面のデータは道具の書き出しと同じ', async () => {
  assert.equal(texts.length, 119 + 4)
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(texts.reduce((sum, text) => sum + text.sentences.length, 0), 3236 + 109)
  const { ledger, data, candidates } = await buildQuestionLedger()
  assert.equal(readQuestionLedger(), questionLedgerJson(ledger))
  assert.equal(readQuestionModule(), questionModule(data))
  assert.equal(candidates, 188 + 5)
  for (const text of texts) {
    const rows = new Set((ledger[text.id] ?? []).map((row) => Number(row.split(':')[0])))
    text.sentences.forEach((sentence, index) => {
      if (isQuestionCandidate(sentence.en)) assert.ok(rows.has(index + 1), `${text.id} ${index + 1}`)
    })
  }
})

test('④文型の描いた HTML：◇は「?」の1字か問いの語だけを囲み、判断のない文には1つも出ない', () => {
  let ends = 0
  let inside = 0
  const problems = []
  for (const text of texts) {
    text.sentences.forEach((sentence, index) => {
      const where = `${text.id} ${index + 1}`
      const structure = sentence.analysis?.structure
      const marks = MARKS[where]
      const { questions, words } = discourseMarks(structure?.markup ?? '')
      if (!marks) {
        if (questions.length) problems.push(`${where}：判断のない文に◇`)
        return
      }
      for (const { slot, word } of questions) if (word !== '?' && words[slot].groupLast !== true) problems.push(`${where}：${word} がまとまりになっていない`)
      const html = renderToStaticMarkup(React.createElement(NestedRoleSentence, { structure, literal: sentence.literal, sentenceEn: sentence.en }))
      const shown = [...html.matchAll(/data-dm-kind="question">((?:<[^>]*>)*)([^<]*)/g)].map((match) => match[2])
      const expected = marks.flatMap((mark) => (mark === '?' ? [...sentence.en].filter((char) => char === '?') : [mark.split('#')[0]]))
      if (JSON.stringify(shown.map((item) => item.toLowerCase())) !== JSON.stringify(expected)) {
        problems.push(`${where}：画面の◇「${shown.join('・')}」が判断「${expected.join('・')}」と違う`)
      }
      ends += shown.filter((item) => item === '?').length
      inside += shown.filter((item) => item !== '?').length
    })
  }
  assert.deepEqual(problems, [])
  assert.equal(ends, 48)
  assert.equal(inside, 34)
})

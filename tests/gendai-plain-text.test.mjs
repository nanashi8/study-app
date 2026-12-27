// 現代文の②本文は何も書きこんでいない問題文、マークを書きこんだ本文は③構造（requests/2026-12-26-gendai-plain-text-structure.json）。
// 利用者「現代文の記号等が書き込んである本文は構造としなさい。」「何も書いていないまっさらな問題文を本文としなさい。」
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { GENDAI_PASSAGES, gendaiParagraphs } from '../src/data/gendai/index.js'
import { gendaiDiscourseMarks } from '../src/data/gendai/discourse-marks.js'
import { gendaiLogicFor } from '../src/lib/gendaiLogic.js'
import { count, renderLesson, startGendaiSsr, stopGendaiSsr, textOf } from './gendai-ssr.mjs'

before(startGendaiSsr)
after(stopGendaiSsr)

// ②本文に出してはいけない書きこみ。
const WRITTEN = ['data-gendai-dm', 'data-dm-group', 'data-dm-overlay', 'data-gendai-wavy', 'data-gendai-key', 'data-gendai-logic', 'data-gendai-word=', 'data-gendai-example-paren', 'data-sentence-number', 'data-gendai-marks-dock', 'gd-key', 'gd-logic', 'gd-wavy']
const masked = (passage, index) => (passage.blanks ?? [])
  .filter((blank) => blank.sentence === index)
  .reduce((text, blank) => text.replace(blank.text, `【 ${blank.id} 】`), passage.sentences[index].text)

test('②本文：全28本・1419文が問題文のとおりに並び、書きこみは1つもない', () => {
  let sentences = 0
  let paragraphs = 0
  for (const passage of GENDAI_PASSAGES) {
    const html = renderLesson(passage.id, 'words')
    for (const mark of WRITTEN) assert.equal(count(html, mark), 0, `${passage.id}: ②本文に ${mark}`)
    assert.equal(count(html, 'data-gendai-plain-text'), 1, passage.id)
    assert.equal(count(html, 'data-reading-paragraph'), gendaiParagraphs(passage).length, passage.id)
    const pieces = html.split('data-gendai-sentence=').slice(1)
    assert.equal(pieces.length, passage.sentences.length, passage.id)
    passage.sentences.forEach((_, index) => {
      // 傍線部の記号（ア・Aなど）の小さい字を除いた文字が、問題文の文と同じ。
      const text = textOf(`<i ${pieces[index].replace(/<sup[^>]*>.*?<\/sup>/gu, '')}`)
      assert.ok(text.startsWith(masked(passage, index)), `${passage.id} 第${index + 1}文: ${text.slice(0, 40)}`)
      sentences += 1
    })
    assert.equal(count(html, 'data-gendai-mark='), new Set(passage.marks?.map((mark) => mark.id) ?? []).size, `${passage.id}: 傍線部`)
    assert.equal(count(html, 'data-gendai-material='), passage.materials?.length ?? 0, `${passage.id}: 資料`)
    paragraphs += gendaiParagraphs(passage).length
  }
  assert.equal(sentences, 1419)
  assert.equal(paragraphs, 321)
})

test('③構造：全28本・169まとまりに、マークを書きこんだ本文の全文を順に出し、マークの出し入れもここに出す', () => {
  let blocks = 0
  for (const passage of GENDAI_PASSAGES) {
    const html = renderLesson(passage.id, 'svoc')
    const logic = gendaiLogicFor(passage)
    assert.equal(count(html, 'data-gendai-marked-text'), logic.blocks.length, passage.id)
    const numbers = [...html.matchAll(/data-gendai-sentence="(\d+)"/gu)].map((match) => Number(match[1]))
    assert.deepEqual(numbers, passage.sentences.map((_, index) => index + 1), `${passage.id}: 文の並び`)
    assert.equal(count(html, 'data-sentence-number'), passage.sentences.length, passage.id)
    assert.equal(count(html, 'data-gendai-marks-dock'), 1, `${passage.id}: マークの出し入れ`)
    const marked = gendaiDiscourseMarks(passage).reduce((sum, item) => sum + item.marks.length, 0)
    assert.equal(count(html, 'data-gendai-dm=') > 0, marked > 0, `${passage.id}: 接続語のマーク`)
    assert.ok(count(html, 'data-gendai-logic=') > 0, `${passage.id}: 論理のマーク`)
    blocks += logic.blocks.length
  }
  assert.equal(blocks, 169)
})

test('案内の文：マークが②本文に出ると書いた文が、現代文の画面とデータのどこにも残っていない', () => {
  const files = [
    ...readdirSync(new URL('../src/data/gendai/', import.meta.url)).map((name) => `src/data/gendai/${name}`),
    ...readdirSync(new URL('../src/components/', import.meta.url)).filter((name) => name.startsWith('Gendai')).map((name) => `src/components/${name}`),
    ...readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => name.startsWith('Gendai')).map((name) => `src/screens/${name}`),
  ]
  const problems = []
  for (const file of files) {
    readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').split('\n').forEach((line, index) => {
      if (/^\s*(\/\/|\/?\*|\{\/\*)/u.test(line)) return
      if (/②本文(の|に|・|で)[^。]*(マーク|下線|札|A と B|＝)/u.test(line) || /②本文・③構造/u.test(line)) problems.push(`${file}:${index + 1}`)
    })
  }
  assert.deepEqual(problems, [])
})

// 英作文のテーマ別21題の問題文（指示・資料・問い）がそろい、入試の原文の写しが残っていないことを確かめる
// （requests/2026-12-12-writing-real-exam.json。2026-12-26 から、指示・問い・模範解答も自分の文に書き直した。
// requests/2026-12-26-copyright-and-exam-credit.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { WRITING_EXERCISES, WRITING_THEME_EXAMS } from '../src/data/writing.js'

const themes = WRITING_EXERCISES.filter((exercise) => exercise.id.startsWith('wt_'))
const basis = JSON.parse(readFileSync(new URL('../docs/audits/writing-theme-exam-basis.json', import.meta.url), 'utf8'))
const MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu
const plain = (text) => text.replace(MARK, '$2')
const normalize = (text) => plain(text).replace(/[’ʼ]/gu, "'").replace(/[‒–—]/gu, '-').replace(/[０-９]/gu, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0)).replace(/\s+/gu, ' ').trim()
const blockTexts = (block) => [block.text, block.title, block.lead, ...(block.paras ?? []), ...(block.lines ?? []).map((line) => (Array.isArray(line) ? line[1] : line)), ...(block.items ?? []).flatMap((item) => (typeof item === 'string' ? [item] : Array.isArray(item) ? [] : [item.title, ...(item.lines ?? [])]))].filter(Boolean)
const examText = (exam) => exam.blocks.flatMap(blockTexts).join('\n')

// 資料（会話・発表・記事・広告・図表）のある題。ほかの9題は指示と問いだけで、資料がない。
const WITH_MATERIALS = ['wt_5_important_thing', 'wt_5_local_food', 'wt_4_festival_ad', 'wt_3_tour_choice', 'wt_3_washi', 'wt_3_packages', 'wt_pre2_sustainable_travel', 'wt_pre2_alcohol_guideline', 'wt_pre2_technology_japan', 'wt_2_slurping_noodles', 'wt_2_inbound_tourism']

test('テーマ別の全21題に、書き下ろしの問題文があり、読んだ記録と指紋が台帳と合う', () => {
  assert.equal(themes.length, 21)
  assert.deepEqual(Object.keys(WRITING_THEME_EXAMS).sort(), themes.map((exercise) => exercise.id).sort())
  for (const exercise of themes) {
    const exam = WRITING_THEME_EXAMS[exercise.id]
    assert.equal(exam.part, undefined, `${exercise.id}: 冊子の大問の番号を残さない`)
    assert.equal(exam.adapted, true, `${exercise.id}: 書き下ろし`)
    assert.ok(exam.blocks.some((block) => block.t === 'ask' || block.t === 'question'), `${exercise.id}: 設問の指示か問い`)
    const item = basis.items.find((entry) => entry.id === exercise.id)
    assert.ok(item?.examSheet?.read && item.examSheet.note, `${exercise.id}: 読んだ記録`)
    assert.equal(item.examSheet.adapted, exam.adapted, `${exercise.id}: 台帳の改変の印`)
    const fingerprint = createHash('sha256').update(JSON.stringify(exam)).digest('hex').slice(0, 16)
    assert.equal(item.examSheet.fingerprint, fingerprint, `${exercise.id}: 問題文が変わった（読み直して台帳の fingerprint を押し直す）`)
  }
})

test('問いの英文と語数の条件が、冊子の問題文の中にそのまま入っている', () => {
  for (const exercise of themes) {
    const exam = WRITING_THEME_EXAMS[exercise.id]
    const text = normalize(examText(exam))
    // 京都大学の令和7年度は、問いが日本語の指示（英文の問いはない）。
    if (exercise.id !== 'wt_pre1_ai_imagination') assert.ok(text.includes(normalize(exercise.question)), `${exercise.id}: 問いの英文が問題文にない`)
    const conditions = normalize(exam.blocks.filter((block) => ['ask', 'question', 'conditions'].includes(block.t)).flatMap(blockTexts).join(' '))
    const numbers = conditions.match(/\d+/gu)?.map(Number) ?? []
    assert.ok(numbers.includes(exercise.wordRange[0]) || numbers.includes(exercise.wordRange[1]), `${exercise.id}: 語数の条件（${exercise.wordRange}）が指示にない`)
  }
})

test('資料のある題は11題で、ほかの題は指示と問いだけ', () => {
  for (const exercise of themes) {
    const exam = WRITING_THEME_EXAMS[exercise.id]
    const materials = exam.blocks.filter((block) => ['chat', 'ads', 'figures'].includes(block.t) || block.t === 'passage')
    if (WITH_MATERIALS.includes(exercise.id)) assert.ok(materials.length > 0, `${exercise.id}: 書き下ろしの資料がない`)
    // 資料のない題の passage・chat は問いの文そのもの（先生の問いかけ・ルーシーの質問）。
    else for (const block of materials) assert.ok(normalize(blockTexts(block).join(' ')).includes(normalize(exercise.question)), `${exercise.id}: 問いのほかの資料がある`)
  }
})

test('指示・問い・模範解答に、もとの入試の文と10語以上（日本語は20字以上）続けて同じ所がない（写しを戻さない）', () => {
  const words = (text) => plain(text).toLowerCase().replace(/[’ʼ]/gu, "'").match(/[a-z0-9']+/gu) ?? []
  const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12)
  let phrases = 0
  for (const exercise of themes) {
    const item = basis.items.find((entry) => entry.id === exercise.id)
    const source = new Set(item.sourcePhraseHashes)
    const sourceJapanese = new Set(item.sourceJapaneseHashes)
    phrases += source.size
    const texts = [exercise.question, ...exercise.models, ...WRITING_THEME_EXAMS[exercise.id].blocks.flatMap(blockTexts)]
    for (const text of texts) {
      const list = words(text)
      for (let at = 0; at + 10 <= list.length; at += 1) {
        const phrase = list.slice(at, at + 10).join(' ')
        assert.ok(!source.has(hash(phrase)), `${exercise.id}: もとの文と同じ並び「${phrase}」`)
      }
      const japanese = plain(text).replace(/[\s、。，．,.]/gu, '')
      for (let at = 0; at + 20 <= japanese.length; at += 1) {
        const phrase = japanese.slice(at, at + 20)
        assert.ok(!sourceJapanese.has(hash(phrase)), `${exercise.id}: もとの文と同じ並び「${phrase}」`)
      }
    }
  }
  assert.ok(phrases > 500, `もとの文の指紋が ${phrases} しかない`)
})

test('下線・波線の印は閉じていて、設問が指す番号の下線が資料にある。注のある語はすべて注にある', () => {
  for (const exercise of themes) {
    const exam = WRITING_THEME_EXAMS[exercise.id]
    const text = examText(exam)
    assert.ok(!/\[\[|\]\]/u.test(text.replace(MARK, '')), `${exercise.id}: 閉じていない印`)
    const marks = [...text.matchAll(MARK)].map((match) => match[1])
    for (const block of exam.blocks.filter((entry) => entry.t === 'ask')) {
      for (const [, number] of block.text.matchAll(/下線部([①-⑳])/gu)) assert.ok(marks.includes(number), `${exercise.id}: 下線部${number}が資料にない`)
      if (block.text.includes('〰〰線部')) assert.ok(marks.includes('~'), `${exercise.id}: 波線が資料にない`)
    }
    const noted = exam.blocks.filter((block) => block.t === 'notes').flatMap((block) => block.items.map(([word]) => word.toLowerCase()))
    for (const [, word] of text.matchAll(/\*([A-Za-z][A-Za-z-]*)/gu)) {
      assert.ok(noted.some((entry) => entry.startsWith(word.toLowerCase()) || word.toLowerCase().startsWith(entry.replace(/\(s\).*$/u, '').split(' ')[0])), `${exercise.id}: *${word} の注がない`)
    }
  }
})

test('書き出しが決まっている題は、模範解答がどれもその書き出しで始まる', () => {
  for (const exercise of themes) {
    const starters = WRITING_THEME_EXAMS[exercise.id].blocks.find((block) => block.t === 'starters')
    if (!starters) continue
    for (const model of exercise.models) assert.ok(starters.items.some((start) => model.startsWith(`${start} `)), `${exercise.id}: ${model}`)
  }
  assert.ok(WRITING_THEME_EXAMS.wt_5_local_food.blocks.some((block) => block.t === 'starters'))
})

test('英作文の画面は、はじめと組み立ての途中に問題文を出す', () => {
  const source = readFileSync(new URL('../src/screens/WritingPlay.jsx', import.meta.url), 'utf8')
  // 2026-12-13 から、問題文は段（①語句〜④和訳・⑤問題）で読む部品で描く（requests/2026-12-13-writing-exam-layers.json）。
  assert.match(source, /<WritingExamLayered exerciseId=\{exercise\.id\} exam=\{exam\} view=\{view\} \/>/u)
  assert.match(source, /<WritingExamMidway exercise=\{exercise\} \/>/u)
  assert.ok(source.includes('data-writing-exam-toggle'))
  assert.ok(!/exercise\.(scene|task)\b/u.test(source), '要約した場面・指示は画面に出さない')
})

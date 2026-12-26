// 全教材の内容・選択肢・解説の誤りを検査した依頼（requests/2026-10-13-content-truth-inspection.json）の固定。
//
//   1) 出題する全問題（全教材の選択問題 6,756 問）を、既存の監査（正答が一意・選択肢の説明がある）とは別の物差しで確かめる。
//      正解の説明が「不正解」で始まる・誤答の説明が「正解」で始まる食い違い、誤答を空所に入れた文が別の問題の正しい文と
//      一致する（誤答が実は正しい）ことを全件で落とす。
//   2) 語の成り立ちで、同じ語根とは確かめられないのに「X と同じ語源」と書いていた組を直した本文を固定する。
//   3) 社会・理科の語句で、事実と食い違っていた言い方を直した本文を固定する。
import assert from 'node:assert/strict'
import test from 'node:test'
import { ETYMOLOGY_WORD_STORIES } from '../src/data/vocab.js'
import { ALL_SUBJECT_TERMS } from '../src/data/subjects/index.js'
import { GRAMMAR } from '../src/data/grammar.js'
import { questionRecords } from './question-records.mjs'



const RECORDS = questionRecords()

test('全問題の選択肢：正解が選択肢に1つだけあり、全選択肢に説明がある', () => {
  assert.ok(RECORDS.length >= 6700, `選択問題が ${RECORDS.length} 問しか集まらない`)
  const problems = []
  for (const r of RECORDS) {
    const hits = r.choices.filter((c) => c === r.answer).length
    if (hits !== 1) problems.push(`${r.bank} ${r.id}: 正解が選択肢に${hits}個`)
    r.notes.forEach((note, i) => {
      if (typeof note !== 'string' || !note.trim()) problems.push(`${r.bank} ${r.id}: 選択肢${i + 1}の説明が空`)
    })
  }
  assert.deepEqual(problems, [])
})

test('全問題の選択肢：正解の説明が「不正解」で始まらず、誤答の説明が「正解」で始まらない', () => {
  const NEGATIVE_HEAD = /^(不正解|間違い|まちがい|誤答|誤り[。、：:です]|×)/
  const POSITIVE_HEAD = /^(正解|正答|正しい[。、：:です]|○)/
  const problems = []
  for (const r of RECORDS) {
    r.choices.forEach((choice, i) => {
      const note = r.notes[i] ?? ''
      if (choice === r.answer && NEGATIVE_HEAD.test(note)) problems.push(`${r.bank} ${r.id}: 正解「${choice}」の説明が否定で始まる: ${note.slice(0, 40)}`)
      if (choice !== r.answer && POSITIVE_HEAD.test(note)) problems.push(`${r.bank} ${r.id}: 誤答「${choice}」の説明が肯定で始まる: ${note.slice(0, 40)}`)
    })
  }
  assert.deepEqual(problems, [])
})

const normalizeSentence = (text) => String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s+([.,?!;:])/g, '$1').trim()
const fillBlank = (q, choice) => normalizeSentence(q.replace(/_{2,}/, choice))

test('文法：誤答を空所に入れた文が、別の問題の正しい完成文と一致しない（誤答が実は正しい問題がない）', () => {
  const known = new Map()
  for (const g of GRAMMAR) {
    for (const sentence of [fillBlank(g.q, g.answer), g.sentence?.en && normalizeSentence(g.sentence.en)].filter(Boolean)) {
      if (!known.has(sentence)) known.set(sentence, g.id)
    }
  }
  const problems = []
  for (const g of GRAMMAR) {
    if (!/_{2,}/.test(g.q)) continue
    for (const choice of g.choices) {
      if (choice === g.answer) continue
      const owner = known.get(fillBlank(g.q, choice))
      if (owner && owner !== g.id) problems.push(`${g.id}: 誤答「${choice}」を入れた文が ${owner} の正しい文と同じ`)
    }
  }
  assert.deepEqual(problems, [])
})

// 会話文（問い—答え）の問題は、完成文に答えの文も含むので、sentence.en は問いの文だけを持つ。
const DIALOGUE_SENTENCE_IDS = new Set([
  'gr_5_wh_1', 'gr_5_wh_2', 'gr_5_be_4', 'gr_5_wh_3', 'gr_5_pron_3', 'gr_5_wh_4',
  'gr_4_modal_2', 'gr_2_inv_1', 'gr_2_inv_2', 'gr_5_pron_x1',
])

test('文法：正解を空所に入れた文と、問題が持つ完成文（sentence.en）が一致する', () => {
  const problems = []
  for (const g of GRAMMAR) {
    if (!/_{2,}/.test(g.q) || !g.sentence?.en) continue
    if (DIALOGUE_SENTENCE_IDS.has(g.id)) continue
    if (fillBlank(g.q, g.answer) !== normalizeSentence(g.sentence.en)) problems.push(`${g.id}: 「${fillBlank(g.q, g.answer)}」≠「${g.sentence.en}」`)
  }
  assert.deepEqual(problems, [])
})

const storyNote = (head) => ETYMOLOGY_WORD_STORIES.find((story) => story.head === head)?.note ?? ''

test('語の成り立ち：同じ語根とは確かめられない組を「同じ語源」と書かない', () => {
  // [見出し語, 「同じ語源」と書いてはならない語]。直した理由は src/data/etymology-word-notes-clear.js の truth のコメントにある。
  const FORBIDDEN_SAME_ORIGIN = [
    ['fluid', 'flow'],
    ['fluctuate', 'flow'],
    ['fervent', 'fever'],
    ['bullet', 'ball'],
  ]
  for (const [head, other] of FORBIDDEN_SAME_ORIGIN) {
    const note = storyNote(head)
    assert.ok(note, `${head}: 語の成り立ちがない`)
    assert.ok(!new RegExp(`${other}[^。]*と同じ語源`).test(note), `${head}: ${other} と同じ語源とは確かめられない: ${note}`)
  }
  assert.match(storyNote('fluctuate'), /fluere「流れる」/)
  assert.match(storyNote('fluid'), /fluent と同じ語源/)
})

test('語の成り立ち：接頭辞の意味を取り違えない（dimension の di- は「離して」で「完全に」ではない）', () => {
  const note = storyNote('dimension')
  assert.ok(!/di[-]?「完全に」/.test(note), note)
  assert.match(note, /di-「離して/)
})

test('社会・理科の語句：ESD は SDGs の「目標」ではなく目標4のターゲットとして書く', () => {
  const term = ALL_SUBJECT_TERMS.find((entry) => entry.term === 'ESD')
  assert.ok(term, 'ESD の語句がない')
  assert.ok(!/SDGsの目標の1つ/.test(term.note), term.note)
  assert.match(term.note, /目標4/)
  assert.match(term.note, /ターゲット/)
})

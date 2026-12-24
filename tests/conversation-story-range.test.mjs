// 会話表現の教材の学習範囲（requests/2026-12-23-conversation-story.json の range-covered・no-illustration・learning-material）。
// 範囲の台帳は docs/audits/conversation-story-range.json。
//   ・学習指導要領の言語の使用場面・言語の働きの全項目と、依頼の文の場面の全部に、場面と表現がある
//   ・熟語の教材のうち会話の言い方の全件が、覚える表現か、会話の本文に出る。出さないものは理由がある
//   ・覚える表現は全部、場面の会話と別の会話の復習の両方に、その言い方で出る（形が変わるものは台帳に出方を書く）
//   ・絵を使わず、ほかの教材と同じ一覧・記録・選び方に入っている
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CONVERSATION_EPISODES, CONVERSATION_EXPRESSIONS, CONVERSATION_TURNS, conversationTurnsForExpression } from '../src/data/conversation/index.js'
import { CONVERSATION_FUNCTIONS, CONVERSATION_SCENES } from '../src/data/conversation/functions.js'
import { findLearningContent } from '../src/lib/learningContentCore.js'
import { PHRASES } from '../src/data/phrases.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const range = JSON.parse(read('docs/audits/conversation-story-range.json'))
const STAGES = { junior: [10, 25], senior: [9, 36] }

test('学習指導要領の使用場面と働きの全項目に、中学・高校それぞれの場面と表現がある', () => {
  for (const [stage, [scenes, functions]] of Object.entries(STAGES)) {
    const table = range.curriculum[stage]
    assert.deepEqual([table.scenes.length, table.functions.length], [scenes, functions], stage)
    const tags = new Set(CONVERSATION_EPISODES.filter((episode) => episode.stage === stage).flatMap((episode) => episode.tags))
    const used = new Set(CONVERSATION_EXPRESSIONS.filter((item) => item.stage === stage).map((item) => item.fn))
    assert.deepEqual(table.scenes.filter(([, wanted]) => !wanted.some((tag) => tags.has(tag))).map(([name]) => name), [], `${stage}: 場面がない`)
    assert.deepEqual(table.functions.filter(([, fn]) => !used.has(fn)).map(([name]) => name), [], `${stage}: 働きの表現がない`)
  }
  const mapped = Object.values(range.curriculum).flatMap((table) => [...table.scenes.flatMap(([, tags]) => tags), ...table.functions.map(([, fn]) => fn)])
  assert.deepEqual(mapped.filter((id) => !CONVERSATION_SCENES[id] && !CONVERSATION_FUNCTIONS[id]), [])
  assert.deepEqual(CONVERSATION_EXPRESSIONS.filter((item) => !CONVERSATION_FUNCTIONS[item.fn]).map((item) => item.id), [])
  const used = new Set(CONVERSATION_EXPRESSIONS.map((item) => item.fn))
  assert.deepEqual(Object.keys(CONVERSATION_FUNCTIONS).filter((fn) => !used.has(fn)), [], '一覧に中身のない働きがある')
})

test('依頼の8つの場面が、高校受験・大学受験のどちらにもある', () => {
  assert.equal(range.request.length, 8)
  for (const [name, tag] of range.request) {
    assert.ok(CONVERSATION_SCENES[tag], name)
    const all = CONVERSATION_EPISODES.filter((episode) => episode.tags.includes(tag)).length
    assert.ok(all >= 4, `${name}: ${all}場面`)
    for (const stage of Object.keys(STAGES)) {
      if (tag === 'business' && stage === 'junior') continue // 仕事の場面は、職場体験をする大学受験の範囲だけ
      const count = CONVERSATION_EPISODES.filter((episode) => episode.stage === stage && episode.tags.includes(tag)).length
      assert.ok(count >= 1, `${name} ${stage}: ${count}場面`)
    }
  }
})

const bodyOf = (turn) => [...turn.cue, ...turn.choices, ...turn.choices.map((choice) => choice.reply), ...turn.again.cue, ...turn.again.choices].map((line) => line.en ?? '')

test('熟語の教材のうち会話の言い方の全件が、覚える表現か本文に出る。出さないものは理由がある', () => {
  const words = /会話|返事|あいさつ|挨拶|電話|応答|相づち|返し方|返答|くだけた|丁寧|ていねい|頼む|お礼|謝/
  const population = PHRASES.filter((item) => item.kind === 'idiom' && words.test([item.note, item.origin, item.meaning].join(' '))).map((item) => item.phrase)
  assert.deepEqual(Object.keys(range.phrases).sort(), [...new Set(population)].sort())
  const ids = new Set(CONVERSATION_EXPRESSIONS.map((item) => item.id))
  const body = CONVERSATION_TURNS.flatMap(bodyOf).join('\n').toLowerCase()
  for (const [phrase, entry] of Object.entries(range.phrases)) {
    assert.equal(['expressions', 'text', 'reason'].filter((key) => entry[key]).length, 1, phrase)
    for (const id of entry.expressions ?? []) assert.ok(ids.has(id), `${phrase}: 表現 ${id} がない`)
    if (entry.text) assert.ok(body.includes(entry.text), `${phrase}: 本文に「${entry.text}」がない`)
    if (entry.reason) assert.ok(entry.reason.length >= 15, `${phrase}: 理由が短い`)
  }
})

const wordsOf = (text) => text.toLowerCase().replaceAll('’', "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)

/** 言い方の語が、その並びで本文に出る割合。 */
function shown(expression, texts) {
  const wanted = wordsOf(expression.en)
  return Math.max(...texts.map((text) => {
    const words = wordsOf(text)
    const row = Array(words.length + 1).fill(0)
    for (const word of wanted) {
      let left = 0
      for (let at = 1; at <= words.length; at += 1) {
        const up = row[at]
        row[at] = word === words[at - 1] ? left + 1 : Math.max(row[at], row[at - 1])
        left = up
      }
    }
    return row[words.length] / wanted.length
  }))
}

test('全部の表現が、場面の会話と別の会話の復習の両方に、その言い方で出る', () => {
  const parts = {
    main: (turn) => [...turn.cue, turn.choices[0], turn.choices[0].reply].map((line) => line.en ?? ''),
    again: (turn) => [...turn.again.cue, turn.again.choices[0]].map((line) => line.en ?? ''),
  }
  for (const [part, textsOf] of Object.entries(parts)) {
    const contrasted = new Set()
    const variants = range.variants[part]
    const missing = []
    const used = new Set()
    for (const item of CONVERSATION_EXPRESSIONS) {
      const turns = conversationTurnsForExpression(item.id)
      assert.ok(turns.length, `${item.id}: 問題がない`)
      if (Math.max(...turns.map((turn) => shown(item, textsOf(turn)))) >= 0.75) continue
      const written = turns.find((turn) => variants[turn.id] && textsOf(turn).some((text) => text.includes(variants[turn.id])))
      // ここでは「惜しい」の選択肢として出し、使う相手や場合のちがいを学ぶ表現（もう片方ではぴったりの答えになる）
      const contrast = turns.find((turn) => turn.id === range.contrast[part][item.id])
      if (written) used.add(written.id)
      else if (contrast && shown(item, [(part === 'main' ? contrast : contrast.again).choices[1].en]) >= 0.75) contrasted.add(item.id)
      else missing.push(`${item.id}（${turns.map((turn) => turn.id).join(' ')}）${item.en} … ${textsOf(turns[0]).join(' / ')}`)
    }
    assert.deepEqual(missing, [], `${part}: 言い方が本文に出ていない`)
    assert.deepEqual(Object.keys(variants).filter((id) => !used.has(id)), [], `${part}: 使われていない形ちがいの記録`)
    assert.deepEqual([...contrasted].sort(), Object.keys(range.contrast[part]).sort(), `${part}: 使われていない対比の記録`)
  }
})

test('絵を使わず、文字だけで出す', () => {
  const files = [
    ...readdirSync(new URL('../src/data/conversation/', import.meta.url)).map((name) => `src/data/conversation/${name}`),
    ...readdirSync(new URL('../src/screens/', import.meta.url)).filter((name) => name.startsWith('Conversation')).map((name) => `src/screens/${name}`),
    'src/lib/conversationStory.js',
    'src/lib/conversationStoryState.js',
  ]
  assert.ok(files.length >= 19)
  for (const file of files) {
    assert.doesNotMatch(read(file), /<img|<picture|<canvas|backgroundImage|publicAssetUrl|\.(png|jpe?g|webp|gif|svg|avif)\b/i, file)
  }
})

test('学習教材として一覧・記録に登録され、全部の表現と問題を数える', () => {
  const content = findLearningContent('conversation')
  assert.ok(content)
  assert.equal(content.items.length, CONVERSATION_EXPRESSIONS.length)
  assert.equal(content.quizItems.length, CONVERSATION_TURNS.length)
})

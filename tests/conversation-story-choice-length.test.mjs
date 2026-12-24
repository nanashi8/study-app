// 会話表現の選択肢が、長さだけで当てられないこと（requests/2026-12-24-conversation-chat-flow.json の choice-length）。
//   会話を長くするために足した問いは、正解がいちばん長い問いが87%あった。まちがいの選択肢を正解より長く書き直して、偶然の割合まで下げた。
//   新しく問いを足したときに、また正解だけが長くなるのを止める。
//   そのあと正解が「2番目に長い」問いに集まっていたので、長さの順のどこにも集まらないように、まちがいの選択肢580か所をさらに長くした（requests/2026-12-25-conversation-choice-rank.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONVERSATION_TALKS, CONVERSATION_TOPIC_TALKS, CONVERSATION_TURNS } from '../src/data/conversation/index.js'

// 正解が1つの問いは、正解がいちばん長い数と、でたらめに選んで当たる数を数える。分かれ道（正解が2つ以上）は、正解が全部まちがいより長い数を数える。
function measure(questions) {
  const result = { single: 0, longest: 0, chance: 0, shortest: 0, forks: 0, forksLonger: 0 }
  for (const { choices } of questions) {
    const right = choices.filter((choice) => choice.grade === 'best').map((choice) => choice.en.length)
    const wrong = choices.filter((choice) => choice.grade !== 'best').map((choice) => choice.en.length)
    assert.ok(right.length && wrong.length)
    if (right.length > 1) {
      result.forks += 1
      if (Math.min(...right) > Math.max(...wrong)) result.forksLonger += 1
      continue
    }
    result.single += 1
    result.chance += 1 / choices.length
    if (right[0] > Math.max(...wrong)) result.longest += 1
    if (right[0] < Math.min(...wrong)) result.shortest += 1
  }
  return result
}

const GROUPS = [
  ['表現の問い', CONVERSATION_TURNS],
  ['表現の問いの、別の会話の復習', CONVERSATION_TURNS.map((turn) => turn.again)],
  ['会話を長くする問い', CONVERSATION_TALKS],
  ['話題の問い', CONVERSATION_TOPIC_TALKS],
]

test('どの種類の問いも、いちばん長い選択肢を選ぶだけでは、でたらめに選ぶのとほとんど変わらない', () => {
  for (const [name, questions] of GROUPS) assert.ok(questions.length >= 200, name)
  for (const [name, questions] of GROUPS) {
    const { single, longest, chance, shortest } = measure(questions)
    assert.ok(longest / single <= chance / single + 0.055, `${name}: 正解がいちばん長い問いが ${longest}/${single}（偶然は ${Math.round(chance)}）`)
    assert.ok(shortest / single <= chance / single, `${name}: 正解がいちばん短い問いが ${shortest}/${single}`)
  }
})

test('正解が2つ以上ある分かれ道も、正解だけがどれも長い問いは1割まで', () => {
  const { forks, forksLonger } = measure(CONVERSATION_TALKS)
  assert.ok(forks > 0)
  assert.ok(forksLonger / forks <= 0.1, `${forksLonger}/${forks}`)
})

// 長さの順＝正解以上に長いまちがいの数（0なら正解がいちばん長い）。同じ順にばかり正解があると、「2番目に長いものを選ぶ」だけで当たる。
function ranks(questions) {
  const bySize = new Map()
  for (const { choices } of questions) {
    const right = choices.filter((choice) => choice.grade === 'best')
    if (right.length !== 1) continue
    if (!bySize.has(choices.length)) bySize.set(choices.length, Array(choices.length).fill(0))
    bySize.get(choices.length)[choices.filter((choice) => choice.grade !== 'best' && choice.en.length >= right[0].en.length).length] += 1
  }
  return bySize
}

test('正解の長さの順（1番目・2番目・3番目・4番目に長い）が、どこにも集まっていない', () => {
  let total = 0
  for (const [name, questions] of GROUPS) {
    for (const [size, counts] of ranks(questions)) {
      const single = counts.reduce((sum, count) => sum + count, 0)
      total += single
      counts.forEach((count, index) => {
        assert.ok(count / single <= 1 / size + 0.055, `${name}（${size}択）: 正解が${index + 1}番目に長い問いが ${count}/${single}`)
      })
    }
  }
  assert.ok(total >= 1493, `調べた問い ${total}`)
})

test('分かれ道も、長さの順のどこかにいつも正解があることはない', () => {
  const forks = CONVERSATION_TALKS.filter(({ choices }) => choices.filter((choice) => choice.grade === 'best').length > 1)
  assert.ok(forks.length >= 91, `分かれ道 ${forks.length}`)
  const usual = forks.filter(({ choices }) => choices.length === 4)
  const hits = [0, 0, 0, 0]
  for (const { choices } of usual) {
    [...choices].sort((a, b) => b.en.length - a.en.length).forEach((choice, index) => { if (choice.grade === 'best') hits[index] += 1 })
  }
  // 4つのうち2つが正解なので、偶然は半分。
  hits.forEach((count, index) => assert.ok(count / usual.length <= 0.5 + 0.055, `${index + 1}番目に長いものが正解の分かれ道が ${count}/${usual.length}`))
})

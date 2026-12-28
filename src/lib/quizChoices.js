// 正答データや教材IDと衝突しない、選択問題共通の「わからない」回答。
// 実在する英単語IDに "unknown" があるため、その文字列は番兵値に使わない。
export const UNKNOWN_CHOICE_ID = '__study_app_unknown_choice__'

// 学習者に見せる選択肢は「3択＋わからない」でそろえる。
// 4択だと消去法で当てられる余地が大きく、迷った回答が「わからない」に集まらない。
// 教材データ側は4択のまま（誤答ごとの根拠を全件そろえるため）で、出題時にここで絞る。
export const QUIZ_CHOICE_COUNT = 3

// 英文法のうち、選択肢が文や長い語句になる形。正解が長くなりやすいので、出題のときに balanceLength を使う。
export const SENTENCE_GRAMMAR_TYPES = new Set(['rewrite', 'dialogue', 'same-usage'])

function hashSeed(value) {
  let hash = 2166136261
  const text = String(value)
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

// 種（問題ID）だけで決まる順に混ぜる。同じ問題はいつ解いても、前の問題へ戻っても、同じ並びになる。
function shuffleBySeed(list, seed) {
  let state = hashSeed(`order:${seed}`)
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
  const out = [...list]
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[out[index], out[swap]] = [out[swap], out[index]]
  }
  return out
}

/** 選択肢の見た目の長さ。読みがなの（ ）と、[選択肢, 説明] の説明は数えない。 */
export function choiceLength(choice) {
  if (Array.isArray(choice)) return choiceLength(choice[0])
  if (choice && typeof choice === 'object') return choiceLength(choice.choice ?? choice.text ?? choice.label ?? '')
  return [...String(choice ?? '').replace(/（[ぁ-んー・]+）/gu, '')].length
}

// 見せる誤答2つの選び方。正解は説明が要るぶん長くなりやすく、でたらめに2つ選ぶと「いちばん長いもの」を押すだけで
// 半分ほど当たっていた（2026-12-28、requests/2026-12-28-subject-junior-combined.json）。
// 問題ごとに、正解を3択の中で「いちばん長い・中くらい・いちばん短い」のどれにするかを種（問題ID）で決め、それに近くなる
// 誤答の組を選ぶ。その割合は教材ごとに決める（requests/2026-12-28-choice-bias-remaining.json）。true は、正解が長くなりやすい
// 教材で、できるだけ短い側・中くらいにする。ほかの教材は、測った長さの分布に合わせて下の表の割合にする。
export const LENGTH_MIX = Object.freeze({
  kanjiWrite: Object.freeze({ long: 0.1, mid: 0 }),
  kanjiRead: Object.freeze({ long: 0.7, mid: 0 }),
  yoji: Object.freeze({ long: 0.3, mid: 0.35 }),
  kotowaza: Object.freeze({ long: 0.55, mid: 0.3 }),
  abstract: Object.freeze({ long: 0.5, mid: 0.3 }),
  kotenGrammar: Object.freeze({ long: 0, mid: 0.25 }),
  kanbunReading: Object.freeze({ long: 0.25, mid: 0 }),
  form: Object.freeze({ long: 0.35, mid: 0.45 }),
  error: Object.freeze({ long: 0.1, mid: 0.6 }),
  usage: Object.freeze({ long: 0.35, mid: 0.3 }),
  'common-word': Object.freeze({ long: 0.6, mid: 0 }),
})

/** 英文法の形式ごとの balanceLength。 */
export const grammarLengthBalance = (type) => LENGTH_MIX[type] ?? SENTENCE_GRAMMAR_TYPES.has(type)

// 目標（長い・中くらい・短い）ごとの点。目標どおりにできないときは、次に近い形を選ぶ。
const LENGTH_TARGET_SCORES = [[1, 0.5, 0], [0, 1, 0.5], [0, 0.5, 1]]

function pickByLengthMix(list, answerIndex, wrongIndexes, mix, seed) {
  const size = choiceLength(list[answerIndex])
  const point = (hashSeed(`length:${seed}`) % 1000) / 1000
  const { long, mid } = mix === true ? { long: 0, mid: 0 } : mix
  const [atLong, atMid, atShort] = LENGTH_TARGET_SCORES[point < long ? 0 : point < long + mid ? 1 : 2]
  let best = null
  wrongIndexes.forEach((first, step) => wrongIndexes.slice(step + 1).forEach((second) => {
    const sizes = [size, choiceLength(list[first]), choiceLength(list[second])]
    const share = (target) => (size === target ? 1 / sizes.filter((value) => value === target).length : 0)
    const longest = share(Math.max(...sizes))
    const shortest = share(Math.min(...sizes))
    const score = longest * atLong + (1 - longest - shortest) * atMid + shortest * atShort
    if (!best || score > best.score + 1e-9) best = { score, pair: [first, second] }
  }))
  return best.pair
}

// 教材から、正解を必ず残して3択へ絞り、並びを混ぜて返す。
// 正解が長くなりやすい教材（文の選択肢）は balanceLength に true か LENGTH_MIX の割合を渡し、長さで正解が分からないように誤答を選ぶ（pickByLengthMix）。残す誤答も並びも seed（問題ID）だけで決まるため、同じ問題はいつ解いても同じ3択・同じ並びになる。
// 教材は正解を先頭に書くものが多い。混ぜるのを画面任せにすると、忘れた画面で正解がいつも1番目に出るので、
// ここで必ず混ぜる（2026-12-27、requests/2026-12-27-answer-position.json）。
// 添字で正解を持つ教材は、元の添字を付けた選択肢を渡す（LiteratureReader.jsx）。
// isAnswer には正解の値そのもの、または (choice, index) を受け取る判定関数を渡す。
export function limitQuizChoices(choices, isAnswer, { seed = '', count = QUIZ_CHOICE_COUNT, balanceLength = false } = {}) {
  const list = Array.isArray(choices) ? choices : []
  if (list.length <= count) return shuffleBySeed(list, seed)

  const matches = typeof isAnswer === 'function' ? isAnswer : (choice) => choice === isAnswer
  const answerIndexes = []
  const wrongIndexes = []
  list.forEach((choice, index) => {
    ;(matches(choice, index) ? answerIndexes : wrongIndexes).push(index)
  })

  const keep = new Set(answerIndexes)
  const offset = wrongIndexes.length ? hashSeed(seed) % wrongIndexes.length : 0
  const rotated = wrongIndexes.map((_, step) => wrongIndexes[(offset + step) % wrongIndexes.length])
  const ordered = balanceLength && answerIndexes.length === 1 && count - keep.size === 2
    ? pickByLengthMix(list, answerIndexes[0], rotated, balanceLength, seed)
    : rotated
  for (const index of ordered) if (keep.size < count) keep.add(index)
  return shuffleBySeed(list.filter((_, index) => keep.has(index)), seed)
}

/** 並べる問題の、はじめに見せる並び。正しい順のまま（上から押すだけで正解）にはしない。 */
export function shuffledOrderItems(items, seed) {
  const list = Array.isArray(items) ? items : []
  const shown = shuffleBySeed(list, seed)
  const solved = shown.every((item, index) => item === list[index])
  return solved ? [...shown.slice(1), ...shown.slice(0, 1)] : shown
}

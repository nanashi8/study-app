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
// 半分ほど当たっていた（2026-12-28、requests/2026-12-28-subject-junior-combined.json）。正解より長い誤答があれば必ず1つは見せ、
// 2つ以上あれば、半分の問題では2つとも長いもの（正解がいちばん短い）、残りは長いものと短いもの（正解が中くらい）にする。
function orderByLength(list, answerIndex, wrongIndexes, bothLonger) {
  const size = choiceLength(list[answerIndex])
  const longer = wrongIndexes.filter((index) => choiceLength(list[index]) > size)
  const same = wrongIndexes.filter((index) => choiceLength(list[index]) === size)
  const shorter = wrongIndexes.filter((index) => choiceLength(list[index]) < size)
  if (longer.length >= 2 && !bothLonger) return [longer[0], ...shorter, ...same, ...longer.slice(1)]
  return [...longer, ...same, ...shorter]
}

// 教材から、正解を必ず残して3択へ絞り、並びを混ぜて返す。
// 正解が長くなりやすい教材（文の選択肢）は balanceLength を渡し、長さで正解が分からないように誤答を選ぶ（orderByLength）。残す誤答も並びも seed（問題ID）だけで決まるため、同じ問題はいつ解いても同じ3択・同じ並びになる。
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
    ? orderByLength(list, answerIndexes[0], rotated, hashSeed(`length:${seed}`) % 2 === 0)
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

// 正答データや教材IDと衝突しない、選択問題共通の「わからない」回答。
// 実在する英単語IDに "unknown" があるため、その文字列は番兵値に使わない。
export const UNKNOWN_CHOICE_ID = '__study_app_unknown_choice__'

// 学習者に見せる選択肢は「3択＋わからない」でそろえる。
// 4択だと消去法で当てられる余地が大きく、迷った回答が「わからない」に集まらない。
// 教材データ側は4択のまま（誤答ごとの根拠を全件そろえるため）で、出題時にここで絞る。
export const QUIZ_CHOICE_COUNT = 3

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

// 教材から、正解を必ず残して3択へ絞り、並びを混ぜて返す。
// 残す誤答も並びも seed（問題ID）だけで決まるため、同じ問題はいつ解いても同じ3択・同じ並びになる。
// 教材は正解を先頭に書くものが多い。混ぜるのを画面任せにすると、忘れた画面で正解がいつも1番目に出るので、
// ここで必ず混ぜる（2026-12-27、requests/2026-12-27-answer-position.json）。
// 添字で正解を持つ教材は、元の添字を付けた選択肢を渡す（LiteratureReader.jsx）。
// isAnswer には正解の値そのもの、または (choice, index) を受け取る判定関数を渡す。
export function limitQuizChoices(choices, isAnswer, { seed = '', count = QUIZ_CHOICE_COUNT } = {}) {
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
  for (let step = 0; step < wrongIndexes.length && keep.size < count; step += 1) {
    keep.add(wrongIndexes[(offset + step) % wrongIndexes.length])
  }
  return shuffleBySeed(list.filter((_, index) => keep.has(index)), seed)
}

/** 並べる問題の、はじめに見せる並び。正しい順のまま（上から押すだけで正解）にはしない。 */
export function shuffledOrderItems(items, seed) {
  const list = Array.isArray(items) ? items : []
  const shown = shuffleBySeed(list, seed)
  const solved = shown.every((item, index) => item === list[index])
  return solved ? [...shown.slice(1), ...shown.slice(0, 1)] : shown
}

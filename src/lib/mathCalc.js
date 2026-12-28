// 数学の入試の計算：一手ずつ選んで進める演習の決まり（データは src/data/math-calc.js）。
//
// 1問は段の並び。段ごとに「次の一手」の候補（正しい一手1つ＋誤りの一手）を並べ、学ぶ人は選ぶだけ。
// 正しい一手を選ぶと、その段の考え方と、その一手を当てた式が下に積み上がり、次の段へ進む。
// 誤りの一手を選ぶと、なぜ違うかを出し、正しい一手を選び直すまで進まない。
//
//   state = { step: いまの段の番号, misses: { [段]: [選んだ誤りの番号…] }, gaveUp: bool }
//
// 記録は入試演習と同じ mathExamLog（問題の id が mc- で始まる）と、問題ごとの結果 contentQuizResults の math-calc に残す。

// 問題ごとのテスト結果（contentQuizResults）の教材ID。
export const MATH_CALC_QUIZ_DOMAIN = 'math-calc'

// 計算の単元（中学9・高校12）と、単元ごとの問題数。単元ページ・数学マップは、問題のデータを読まずにこれで入口を出す。
export const MATH_CALC_UNIT_IDS = Object.freeze([
  'pn', 'expr1', 'eq1', 'calc2', 'simul', 'expand', 'factor', 'sqrt', 'eq2',
  'realexpr', 'qfn', 'trig', 'complex', 'trigfn', 'explog', 'diff', 'integ', 'seq', 'limit', 'diff3', 'integ3',
])
export const MATH_CALC_PER_UNIT = 20
export const isMathCalcUnit = (unitId) => MATH_CALC_UNIT_IDS.includes(unitId)

/** 記録（mathExamLog）から、入試の計算の問題でいちばん新しい結果が「正解」の数（unitId を渡せばその単元だけ）。 */
export function mathCalcSolvedCount(log, unitId = null) {
  const prefix = unitId ? `mc-${unitId}-` : 'mc-'
  return Object.entries(log ?? {}).filter(([id, attempts]) => id.startsWith(prefix) && attempts?.at(-1)?.result === 'solved').length
}

/** 文字列から決まる 0〜1 の数の並び（同じ問題・同じ段なら、いつも同じ並びになる）。 */
function seeded(text) {
  let h = 2166136261
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5
    return ((h >>> 0) % 100000) / 100000
  }
}

/**
 * 段の候補の並び。正しい一手は 'ok'、誤りの一手は誤りの番号（0, 1, …）。
 * 問題と段で決まる順に混ぜる（正しい一手がいつも同じ位置に来ないように）。
 */
export function moveOrder(problemId, stepIndex, wrongCount) {
  const items = ['ok', ...Array.from({ length: wrongCount }, (_, index) => index)]
  const random = seeded(`${problemId}#${stepIndex}`)
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

export const initialCalcState = () => ({ step: 0, misses: {}, gaveUp: false })

/** 候補を1つ選ぶ。'ok' なら次の段へ、誤りなら記録して同じ段にとどまる。 */
export function pickMove(state, problem, choice) {
  const current = state ?? initialCalcState()
  if (current.gaveUp || current.step >= problem.steps.length) return current
  if (choice === 'ok') return { ...current, step: current.step + 1 }
  const tried = current.misses[current.step] ?? []
  if (tried.includes(choice)) return current
  return { ...current, misses: { ...current.misses, [current.step]: [...tried, choice] } }
}

/** 「わからない」：残りの段をすべて開いて、考え方を読む。 */
export const giveUp = (state, problem) => ({ ...(state ?? initialCalcState()), step: problem.steps.length, gaveUp: true })

export const calcFinished = (state, problem) => (state?.step ?? 0) >= problem.steps.length

export const missCount = (state) => Object.values(state?.misses ?? {}).reduce((sum, list) => sum + list.length, 0)

/** 1問の結果：誤りの一手を選ばずに最後まで → 自力で正解、選び直した → 不正解、わからない → わからない。 */
export function calcResult(state) {
  if (state?.gaveUp) return 'unknown'
  return missCount(state) ? 'wrong' : 'solved'
}

/** 文の中の数式（$…$）を除いた字数。 */
const plainLength = (text) => String(text ?? '').replace(/\$[^$]*\$/g, '').replace(/\s/g, '').length
// 説明の長さ：数式を除いて10字以上、または数式もふくめて20字以上（入試演習のタイルの説明と同じ決まり）。
const explained = (text) => plainLength(text) >= 10 || String(text ?? '').replace(/\s/g, '').length >= 20
const dollarsBalanced = (text) => (String(text ?? '').match(/\$/g) ?? []).length % 2 === 0

/** 1問の形の食い違い（空なら合格）。中身の正しさは tests/math-calc-verify/ が計算し直して確かめる。 */
export function calcProblemIssues(problem) {
  const issues = []
  const say = (message) => issues.push(`${problem.id}: ${message}`)
  if (!/^mc-[a-z0-9]+-\d{2}$/.test(problem.id)) say('id の形がちがう')
  if (!problem.q && !problem.text) say('問題の式も文もない')
  if (!problem.type || plainLength(problem.type) < 4) say('型の名前が短い')
  if (!problem.answer) say('答えがない')
  if (!problem.steps?.length) say('段がない')
  problem.steps?.forEach((step, index) => {
    const at = `段${index + 1}`
    if (plainLength(step.move) < 3) say(`${at}: 正しい一手の文が短い`)
    if (!explained(step.why)) say(`${at}: 考え方が短い（数式を除いて10字・全体で20字に足りない）`)
    if (!step.tex) say(`${at}: その一手を当てた式がない`)
    if ((step.wrong?.length ?? 0) < 2) say(`${at}: 誤りの一手が2つに足りない`)
    if (step.pick !== undefined && plainLength(step.pick) < 3) say(`${at}: 正しい一手の札が短い`)
    const labels = new Set([step.move, ...(step.pick ? [step.pick] : [])])
    step.wrong?.forEach((item, wrongIndex) => {
      if (plainLength(item.label) < 3) say(`${at}: 誤りの一手${wrongIndex + 1}の文が短い`)
      if (!explained(item.note)) say(`${at}: 誤りの一手${wrongIndex + 1}の説明が短い（数式を除いて10字・全体で20字に足りない）`)
      if (labels.has(item.label)) say(`${at}: 同じ文の一手が2つある`)
      labels.add(item.label)
    })
    for (const text of [step.move, step.pick ?? '', step.why, ...(step.wrong ?? []).flatMap((item) => [item.label, item.note])]) {
      if (!dollarsBalanced(text)) say(`${at}: $ の数が奇数「${text}」`)
      if (/[\u0000-\u0009\u000b-\u001f]/.test(String(text))) say(`${at}: 制御文字がある（\\t などの書きまちがい）`)
    }
    if (/[\u0000-\u0009\u000b-\u001f]/.test(String(step.tex))) say(`${at}: 式に制御文字がある`)
  })
  return issues
}

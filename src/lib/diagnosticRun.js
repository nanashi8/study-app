// 実力診断を通しで解く処理のうち、文法・社会・理科・学習診断で共通のもの。教材のデータは読まない（記録の保存でも使う）。

/** まちがえた問題と、同じ単元の確かめの問題のあいだに入れる問題の数。残りが少なければ最後に出す。 */
export const DIAGNOSTIC_CHECK_GAP = 5

/** 確かめの問題を、いちばん先に答えた問題（lastAnswered 番目）の5問あとに入れた並びを返す。 */
export function insertDiagnosticCheck(ids, lastAnswered, checkId) {
  const at = Math.min(ids.length, lastAnswered + 1 + DIAGNOSTIC_CHECK_GAP)
  return [...ids.slice(0, at), checkId, ...ids.slice(at)]
}

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

// 学習診断（28問）の途中の記録。問題は回の番号と種から作り直せるので、答えだけを持つ。解き終えると null。
export function normalizeDiagnosticProgress(value) {
  if (!isRecord(value) || !isRecord(value.answers)) return null
  if (!Number.isSafeInteger(value.attemptNumber) || value.attemptNumber < 1) return null
  if (!Number.isInteger(value.seed) || value.seed < 0 || value.seed > 0xffffffff) return null
  return {
    attemptNumber: value.attemptNumber,
    seed: value.seed,
    answers: Object.fromEntries(Object.entries(value.answers).filter(([, answer]) => typeof answer === 'string')),
  }
}

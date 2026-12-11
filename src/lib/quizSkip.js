// テスト（英単語・熟語の意味とスペル）で、答えずに先へ進む（スキップ・左へ払う）ときの行き先。
// 暗記カードの輪（studyRing.js）と同じで、答えた問題はその回の輪から抜け、
// 飛ばした問題は末尾の次に先頭へ回ったところでまた出る（2026-12-11 利用者の依頼）。
import { answeredSessionIndexes } from './session.js'
import { ringIndexAfter } from './studyRing.js'

/**
 * 次に開く問題の番号。今の問題より後ろのまだ答えていない問題、なければ先頭へ回って探す。
 * 今の問題のほかに答えていない問題がなければ null（答えていれば結果へ、答えていなければその場に留まる）。
 * values は問題の番号 → 回答（未回答は値なしか null）。
 */
export function quizForwardIndex(index, total, values = {}) {
  const answers = Object.fromEntries(answeredSessionIndexes(values).map((answered) => [answered, true]))
  const target = ringIndexAfter(index, total, answers, 'next')
  return target === index ? null : target
}

// 数学の単元を「①この単元で学ぶこと ②例題 ③問題演習」の3段で進める。段ごとの進み具合を数える。
//  learn     … ①を読んだか（読んで②へ進むと mathStoryLog に単元の記録が付く。0か1）。
//              前の版で、単元につながる歴史の話を全部「理解した」にした人も、読んだものとして数える
//  examples  … 例題（誘導問題）のうち解き終えた問題の数（mathDone）
//  practice  … 問題演習（入試演習）のうち、いちばん新しい結果が「自力で正解」の問題の数（mathExamLog）
import { problemsForUnit } from '../data/math.js'
import { chaptersForUnit } from '../data/math-history.js'
import { mathExamProblemsForUnit } from '../data/math-exam.js'
import { latestStudyLog } from './studyLog.js'
import { latestMathExamAttempt } from './mathExamLog.js'
import { mathUnitLearnId } from './mathStoryLog.js'

export const MATH_UNIT_STEPS = Object.freeze([
  Object.freeze({ id: 'learn', number: '①', label: '学ぶこと', title: 'この単元で学ぶこと', unit: '' }),
  Object.freeze({ id: 'examples', number: '②', label: '例題', title: '例題で用語と考え方を確かめる', unit: '問' }),
  Object.freeze({ id: 'practice', number: '③', label: '問題演習', title: '問題演習を段階的に解く', unit: '問' }),
])

export const MATH_UNIT_STEP_IDS = Object.freeze(MATH_UNIT_STEPS.map((step) => step.id))

/** 問題演習は基礎→標準の順（同じ段の中は問題の番号順）。 */
export const mathPracticeProblems = (unitId) => {
  const problems = mathExamProblemsForUnit(unitId)
  return [
    ...problems.filter((problem) => problem.level === 'basic'),
    ...problems.filter((problem) => problem.level !== 'basic'),
  ]
}

/** 問題演習の1問が、その単元の同じ段（基礎・標準）の何問目か。 */
export function mathPracticeStage(problem) {
  if (!problem) return null
  const sameLevel = mathExamProblemsForUnit(problem.unit).filter((item) => item.level === problem.level)
  const index = sameLevel.findIndex((item) => item.id === problem.id)
  return index < 0 ? null : { index: index + 1, total: sameLevel.length }
}

/** 単元の3段それぞれの { done, total }。 */
export function mathUnitStepProgress(unitId, { mathStoryLog, mathDone, mathExamLog } = {}) {
  const chapters = chaptersForUnit(unitId)
  const examples = problemsForUnit(unitId)
  const practice = mathExamProblemsForUnit(unitId)
  const doneSet = new Set(mathDone ?? [])
  const understood = (pageId) => latestStudyLog(mathStoryLog, pageId)?.result === 'understood'
  const read = understood(mathUnitLearnId(unitId)) || (chapters.length > 0 && chapters.every((chapter) => understood(chapter.id)))
  return {
    learn: { done: read ? 1 : 0, total: 1 },
    examples: {
      done: examples.filter((problem) => doneSet.has(problem.id)).length,
      total: examples.length,
    },
    practice: {
      done: practice.filter((problem) => latestMathExamAttempt(mathExamLog, problem.id)?.result === 'solved').length,
      total: practice.length,
    },
  }
}

/** 段の進み具合の表し方。①は1ページなので「読んだ／まだ」、②③は「解いた数/全部」。 */
export const mathUnitStepCount = (step, { done, total }) => (step.id === 'learn' ? (done >= total ? '読んだ' : 'まだ') : `${done}/${total}`)

/** 3段のうち、まだ終わっていない最初の段（全部終わっていれば null）。 */
export function nextMathUnitStep(progress) {
  return MATH_UNIT_STEPS.find((step) => progress[step.id].done < progress[step.id].total)?.id ?? null
}

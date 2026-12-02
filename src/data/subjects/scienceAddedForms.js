// 理科の入試の形で広げた問題（science1Added.js〜science3Added.js）の書き方。どれも入試の段（level 'exam'）。
//   c(問い, [[選択肢, その選択肢の説明], …], 解説, 図?, 図の読み取り方?) … 選ぶ（最初の選択肢が正解）
//   n(問い, 答え, 単位, [解き方の手順, …], 解説, 図?, 図の読み取り方?) … 数を入れる
//   o(問い, [[項目, その項目の説明], …], 解説, 図?) … 並べる（正しい順に書く）。化学反応式・イオンの式を組み立てる問題にも使う
//   w(問い, 模範解答, [[観点, 説明], …], 解説, 図?, 図の読み取り方?) … 文で書く（「〜」という語を使って の語は模範解答に入れる）
const withFigure = (question, figure, read) => (figure ? { ...question, figure, ...(read ? { read } : {}) } : question)

export const addedChoice = (text, choices, explanation, figure, read) => withFigure({ level: 'exam', text, choices, explanation }, figure, read)
export const addedNumber = (text, answer, unit, steps, explanation, figure, read) => withFigure({ level: 'exam', kind: 'number', text, answer, unit, steps, explanation }, figure, read)
export const addedOrder = (text, items, explanation, figure) => withFigure({ level: 'exam', kind: 'order', text, items, explanation }, figure)
export const addedWritten = (text, model, rubric, explanation, figure, read) => withFigure({ level: 'exam', kind: 'written', text, model, rubric, explanation }, figure, read)

// 単元の要点にある図解を、演習でもそのまま読ませるときに使う（図の読み方 guide は演習では出さない）。
//   pointFigure('sc1-01', 'microscope') … 単元 sc1-01 の要点の図解 microscope
//   pointFigure('sc1-05', 'gasGeneration', { gas: 'oxygen' }) … 同じ名前の図解が複数あるとき、属性で選ぶ
import { SCIENCE1_UNITS } from './science1.js'
import { SCIENCE2_UNITS } from './science2.js'
import { SCIENCE3_UNITS } from './science3.js'

const SCIENCE_UNITS = [...SCIENCE1_UNITS, ...SCIENCE2_UNITS, ...SCIENCE3_UNITS]

export function pointFigure(unitId, name, match = {}) {
  const unit = SCIENCE_UNITS.find((entry) => entry.id === unitId)
  const found = []
  const walk = (figure) => {
    if (!figure) return
    if (figure.type === 'diagram' && figure.name === name && Object.entries(match).every(([key, value]) => JSON.stringify(figure[key]) === JSON.stringify(value))) found.push(figure)
    for (const item of figure.items ?? []) walk(item)
  }
  for (const point of unit?.points ?? []) walk(point.figure)
  if (found.length !== 1) throw new Error(`${unitId} の要点の図解 ${name} が ${found.length} 個見つかった（1つに決まらない）`)
  const { guide, ...figure } = found[0]
  return figure
}

/** 単元の要点の図解のうち、条件に合う1つ（同じ名前の図解が複数あり、属性が長いときに使う）。 */
export function pointFigureProps(unitId, name, test) {
  const unit = SCIENCE_UNITS.find((entry) => entry.id === unitId)
  const found = []
  const walk = (figure) => {
    if (!figure) return
    if (figure.type === 'diagram' && figure.name === name && test(figure)) found.push(figure)
    for (const item of figure.items ?? []) walk(item)
  }
  for (const point of unit?.points ?? []) walk(point.figure)
  if (found.length !== 1) throw new Error(`${unitId} の要点の図解 ${name} が ${found.length} 個見つかった（1つに決まらない）`)
  return found[0]
}

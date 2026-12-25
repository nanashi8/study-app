// 数学の入試演習と例題は、「答え合わせ」のボタンを押さなくても、タイルを入れるだけで次々進む
// （requests/2026-12-25-math-auto-check.json）。全840問の空所のある全行をデータで確かめる。
// 画面での進み方・二度押しは tests/math-choices-bottom.test.mjs が代表2問で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MATH_PROBLEMS } from '../src/data/math.js'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { mathGuidedWork } from '../src/data/math-guided-work.js'
import { mathExamWork } from '../src/data/math-exam-work.js'
import { answerTile, fillLineIndexes, lineMarks, lockedTiles, removeTile, workLinesDone, workResult } from '../src/lib/mathWork.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const PROBLEMS = [
  ...Object.values(MATH_PROBLEMS).flat().map(({ id }) => ({ id, lines: mathGuidedWork(id) })),
  ...MATH_EXAM_PROBLEMS.map(({ id }) => ({ id, lines: mathExamWork(id) })),
]
const rightTile = (line, slot) => line.tiles.findIndex((tile) => tile.blank === slot)

test('全840問の全行で、最後の空所にタイルを入れたときに答え合わせをし、合っていれば次の行へ進む', () => {
  assert.equal(PROBLEMS.length, 634 + 206) // 2026-12-26、入試演習に206問（requests/2026-12-25-math-exam-expand.json）
  const failures = []
  for (const { id, lines } of PROBLEMS) {
    let state = {}
    const fills = fillLineIndexes(lines)
    fills.forEach((index, at) => {
      const line = lines[index]
      line.blanks.forEach((_, slot) => {
        if (state[index]?.tries) failures.push(`${id} 行${index + 1}: 空所が残っているのに答え合わせをした`)
        state = answerTile(state, line, index, rightTile(line, slot))
      })
      if (!state[index]?.solved || state[index].tries.length !== 1 || workLinesDone(lines, state) !== at + 1) failures.push(`${id} 行${index + 1}: 埋めても進まない`)
    })
    if (workResult(lines, state) !== 'solved') failures.push(`${id}: 全行を正しく埋めても「正解」にならない`)
  }
  assert.deepEqual(failures, [])
})

test('全行のどの空所をまちがえても、外さずに正しいタイルを押すだけで×の空所に入り、合っていた空所は残って進む', () => {
  const failures = []
  let checked = 0
  for (const { id, lines } of PROBLEMS) {
    for (const index of fillLineIndexes(lines)) {
      const line = lines[index]
      const wrong = line.tiles.findIndex((tile) => tile.blank === null)
      line.blanks.forEach((_, bad) => {
        checked += 1
        let state = {}
        line.blanks.forEach((__, slot) => { state = answerTile(state, line, index, slot === bad ? wrong : rightTile(line, slot)) })
        const marks = lineMarks(state[index])
        const where = `${id} 行${index + 1} 空所${bad + 1}`
        if (state[index].solved || marks.filter((mark) => !mark).length !== 1 || marks[bad]) failures.push(`${where}: ×が正しく付かない`)
        // 同じ×のタイルをもう一度押しても、答え合わせの回数は増えない。
        if (answerTile(state, line, index, wrong) !== state) failures.push(`${where}: ×のタイルをまた押せる`)
        if (lockedTiles(state[index]).has(rightTile(line, bad))) failures.push(`${where}: 正しいタイルを押せない`)
        const next = answerTile(state, line, index, rightTile(line, bad))
        if (!next[index].solved || next[index].tries.length !== 2) failures.push(`${where}: 入れ直しても進まない`)
        if (workResult(lines, next) === 'solved') failures.push(`${where}: まちがえた行を自力で正解にした`)
      })
    }
  }
  assert.ok(checked > 1000, `${checked}か所`)
  assert.deepEqual(failures, [])
})

test('空所を1つ外しても、ほかの空所のタイルはずれず、空いた所に次のタイルが入る', () => {
  const line = { blanks: ['1', '2', '3'], unordered: false, tiles: [{ label: '1', blank: 0 }, { label: '2', blank: 1 }, { label: '3', blank: 2 }, { label: '4', blank: null }] }
  let state = answerTile(answerTile({}, line, 0, 3), line, 0, 1)
  state = removeTile(state, 0, 0)
  assert.deepEqual(state[0].placed, [null, 1])
  state = answerTile(answerTile(state, line, 0, 0), line, 0, 2)
  assert.deepEqual(state[0].placed, [0, 1, 2])
  assert.equal(state[0].solved, true)
  assert.equal(state[0].tries.length, 1)
})

test('「答え合わせ」のボタンは、数学の解く画面のどこにもない', () => {
  for (const path of ['src/components/MathWork.jsx', 'src/components/MathCalcMoves.jsx', 'src/screens/MathExamSolve.jsx', 'src/screens/MathSolve.jsx', 'src/screens/MathCalcSolve.jsx']) {
    const visible = read(path).split('\n').filter((line) => !/^\s*(\/\/|\{\/\*)/.test(line)).join('\n')
    assert.doesNotMatch(visible, /答え合わせ|math-work-check|onCheck/, path)
  }
})

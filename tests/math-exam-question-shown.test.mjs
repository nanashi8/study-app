// 数学の入試演習で、問題文が指すもの（「次の式」・小問の問い・選択肢）が画面に全部出る
// （requests/2026-12-25-math-exam-missing-questions.json）。
// 小問の問いをデータに持ちながら、画面に出していなかった（94問・191個）。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { MATH_EXAM_PROBLEMS } from '../src/data/math-exam.js'
import { examProblemPreview, templateBoxes } from '../src/lib/mathExam.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
let vite
let Parts
let Text

before(async () => {
  vite = await createServer({ logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' })
  Parts = (await vite.ssrLoadModule('/src/components/MathWork.jsx')).MathExamQuestionParts
  Text = (await vite.ssrLoadModule('/src/components/MathText.jsx')).MathText
})
after(() => vite?.close())

const markup = (component, props, children) => renderToStaticMarkup(React.createElement(component, props, children))

test('全566問で、小問の問いと選択肢が問題の欄に全部出る', () => {
  assert.equal(MATH_EXAM_PROBLEMS.length, 360 + 206) // 2026-12-26、入試をもとにした206問（requests/2026-12-25-math-exam-expand.json）
  const missing = []
  let questions = 0
  let withOptions = 0
  for (const problem of MATH_EXAM_PROBLEMS) {
    const html = markup(Parts, { problem })
    if (html.includes('katex-error')) missing.push(`${problem.id}: 式が崩れている`)
    for (const part of problem.parts) {
      if (part.q) {
        questions += 1
        if (!html.includes(markup(Text, {}, part.q))) missing.push(`${problem.id}: 問い「${part.q}」`)
      }
      for (const box of templateBoxes(part.answer)) {
        const options = problem.choices?.[box]?.options ?? []
        // 「⓪の箱ひげ図」は、図の中に⓪〜②の印つきで出ている。
        const inFigure = options.length > 0 && options.every((option) => /^[⓪①②③]の/.test(option))
        if (inFigure) assert.ok(problem.figure, `${problem.id}: 選択肢を見せる図がない`)
        else if (options.length) withOptions += 1
        for (const option of inFigure ? [] : options) {
          if (!html.includes(markup(Text, {}, option))) missing.push(`${problem.id}: 選択肢「${option}」`)
        }
      }
    }
    // 「⓪〜③から選びなさい」と言う問題は、必ず選択肢のデータを持つ。
    if (/⓪[〜・]/.test(JSON.stringify([problem.text, problem.parts])) && !problem.choices) missing.push(`${problem.id}: 選択肢がない`)
  }
  assert.deepEqual(missing, [])
  assert.equal(questions, 191 + 329) // 2026-12-26、足した206問の小問の問い329個（requests/2026-12-25-math-exam-expand.json）
  assert.ok(withOptions >= 20, `選択肢を出した欄 ${withOptions}`)
  assert.match(read('src/screens/MathExamSolve.jsx'), /<MathExamQuestionParts problem=\{problem\} \/>/)
})

test('問題文は、画面に出ない解答欄の名前（ア・イ）を指さない', () => {
  const pointing = MATH_EXAM_PROBLEMS.filter((problem) => /(?<![ァ-ヶー［])[アイウエオ](?![ァ-ヶー］])/.test(problem.text))
  assert.deepEqual(pointing.map((problem) => problem.id), [])
})

test('問題を選ぶ一覧2画面でも、「次の式」の式と小問の問いを問題文に続けて出す', () => {
  for (const problem of MATH_EXAM_PROBLEMS) {
    const preview = examProblemPreview(problem)
    assert.ok(preview.startsWith(problem.text), problem.id)
    for (const part of problem.parts) if (part.q) assert.ok(preview.includes(part.q), `${problem.id}: ${part.q}`)
    // 表（度数分布表など）は一覧の1行に入らないので、解く画面だけで見せる。
    if (problem.math && !problem.math.includes('\\begin{array}')) assert.ok(preview.includes(problem.math), problem.id)
    assert.ok(!markup(Text, {}, preview).includes('katex-error'), problem.id)
  }
  for (const file of ['src/screens/MathIntro.jsx', 'src/screens/MathExamUnit.jsx']) {
    assert.match(read(file), /<MathText>\{examProblemPreview\(problem\)\}<\/MathText>/, file)
  }
})

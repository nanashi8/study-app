import { Fragment } from 'react'
import { cx } from './ui.jsx'

// 入試に出る形の問題文（requests/2026-12-26-grammar-exam-questions.json）。
//   誤り    … 4つの下線部に番号を付ける（選択肢の番号と同じ）
//   同じ用法 … 比べる語に下線を付ける
//   対話文  … 1人の発言を1行にする
//   共通語  … 2つの文を1行ずつ並べる
//   書き換え … もとの文を上、空所のある文を下に置く
//   語形    … 空所のうしろに、形を変える語を（　）で見せる
export const CIRCLED = Object.freeze(['①', '②', '③', '④'])

const Blank = () => <span className="mx-1 inline-block min-w-[2.5em] border-b-2 border-brand-300 align-baseline">&nbsp;</span>

/** 空所 ___ を下線つきの空欄にする。 */
export function BlankText({ text }) {
  const parts = text.split('___')
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 && <Blank />}
    </Fragment>
  ))
}

function Underlined({ item }) {
  return item.parts.map((part, index) => {
    if (part.choice) {
      return (
        <span key={index} data-grammar-underline={part.choice}>
          <span className="text-sm text-brand-500">{CIRCLED[item.choices.indexOf(part.choice)]}</span>
          <span className="underline decoration-2 underline-offset-4">{part.text}</span>
        </span>
      )
    }
    return part.underline
      ? <span key={index} className="underline decoration-2 underline-offset-4" data-grammar-underline={part.text}>{part.text}</span>
      : <Fragment key={index}>{part.text}</Fragment>
  })
}

function Lines({ lines }) {
  return lines.map((line) => {
    const [, speaker, text] = line.match(/^([A-Z]): (.*)$/) ?? [null, null, line]
    return (
      <span key={line} className="flex gap-2" data-grammar-line>
        <span className="w-5 shrink-0 text-brand-500">{speaker ?? '・'}</span>
        <span className="min-w-0 flex-1"><BlankText text={text} /></span>
      </span>
    )
  })
}

const SHOWN = Object.freeze({
  error: (item) => <Underlined item={item} />,
  'same-usage': (item) => <Underlined item={item} />,
  dialogue: (item) => <Lines lines={item.lines} />,
  'common-word': (item) => <Lines lines={item.lines} />,
  form: (item) => (
    <>
      <BlankText text={item.q} />
      <span className="ml-1.5 inline-block text-brand-600" data-grammar-base-word>{`（ ${item.baseWord} ）`}</span>
    </>
  ),
  rewrite: (item) => (
    <>
      <span className="block" data-grammar-source>{item.source}</span>
      {!item.sameSentence && (
        <>
          <span className="my-1 block text-center text-base text-brand-400" aria-hidden="true">↓</span>
          <span className="block"><BlankText text={item.q} /></span>
        </>
      )}
    </>
  ),
})

export const isGrammarExamLayout = (item) => Boolean(SHOWN[item?.questionType])

export function GrammarExamQuestion({ item, className }) {
  return (
    <h2 className={cx('text-english space-y-1.5 text-left font-display text-xl font-extrabold leading-relaxed text-ink', className)} data-grammar-question-body data-grammar-exam-question={item.questionType}>
      {SHOWN[item.questionType](item)}
    </h2>
  )
}

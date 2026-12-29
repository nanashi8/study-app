import { MARK_SHAPES, TURN_SHAPE } from '../lib/discourseMarkDraw.js'
import { useVerticalText } from '../lib/verticalText.js'
import { cx } from './ui.jsx'
import { markTextParts } from '../lib/markTextParts.js'

// 読み方の説明の中の記号を、本文の④文型と同じ形・同じ見た目で描く（requests/2026-12-18-key-points-mark-figures.json）。
// 2026-12-18 利用者「読解の要点に表示されている図形は、本文のものと同じように描画しなさい。」
// 形（MARK_SHAPES）と線（.dm-shape・.dm-ref-line・.dm-wavy-line・.dm-key-band・.dm-paren）は④文型と同じものを使う。
// ④と同じく、図形は横が語＋左右 .3em、縦は1.5文字の高さで語の上に重ねる。語がないときは1文字ぶんの空きを囲む。

// 図形を付ける語。英語の語だけ lang="en" にする（日本語の語は、まわりの日本語の字体のまま出す）。
function Word({ word }) {
  return /^[\x20-\x7e]+$/.test(word) ? <span lang="en">{word}</span> : <span>{word}</span>
}

/** つなぎの語の図形（▷◁・▷・◁・⬜︎・◯・◇）を語に重ねた1まとまり。 */
function ShapeFigure({ kind, word }) {
  const vertical = useVerticalText()
  const shapes = (MARK_SHAPES[kind] ?? []).map(([Tag, attributes], index) => (
    <Tag key={index} {...attributes} vectorEffect="non-scaling-stroke" />
  ))
  // 図形の高さ（1.5文字）を自分の箱で取り、前後の行に重ならないようにする（行の高さが図形のぶんだけ広がる）。
  return (
    <span className="relative mx-1 my-0.5 inline-flex h-[1.5em] items-center px-[0.3em] align-middle" data-mark-figure={kind}>
      {word ? <Word word={word} /> : <span className="inline-block w-[1em]" aria-hidden="true">{'\u00a0'}</span>}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="dm-shape"
        style={{ left: 0, top: 0, width: vertical ? '1.5em' : '100%', height: vertical ? '100%' : '1.5em' }}
        aria-hidden="true"
        data-dm-shape={kind}
      >
        {vertical ? <g transform={TURN_SHAPE}>{shapes}</g> : shapes}
      </svg>
    </span>
  )
}

const SHAPE_KINDS = new Set(['forward', 'contrast', 'reason', 'summary', 'add', 'question'])

/** 記号1つ。kind は記号の見方の種類（key・wavy・contrast・forward・reason・summary・add・question・example・ref）。word は図形を付ける語。 */
export function MarkFigure({ kind, word = '', className }) {
  const vertical = useVerticalText()
  if (SHAPE_KINDS.has(kind)) return <ShapeFigure kind={kind} word={word} />
  if (kind === 'example') {
    return (
      <span className={cx(word ? 'inline' : 'inline-block', className)} data-mark-figure="example">
        <span className="dm-paren" aria-hidden="true" data-dm-paren="open">{'（'}</span>
        {word ? <Word word={word} /> : <span className="inline-block w-[0.9em]" aria-hidden="true">{' '}</span>}
        <span className="dm-paren" aria-hidden="true" data-dm-paren="close">{'）'}</span>
      </span>
    )
  }
  if (kind === 'ref') {
    return (
      <span className={cx('dm-ref mx-0.5', className)} data-mark-figure="ref">
        <Word word={word || 'this'} />
        <span className="dm-ref-line" aria-hidden="true" />
      </span>
    )
  }
  if (kind === 'wavy') {
    // 縦書きでは、現代文の本文と同じ波線（字の右）にする。
    if (vertical) return <span className={cx('gd-wavy mx-0.5', className)} data-mark-figure="wavy"><Word word={word || 'must'} /></span>
    return (
      <span className={cx('relative mx-0.5 inline-block pb-[5px]', className)} data-mark-figure="wavy">
        <Word word={word || 'must'} />
        <span className="dm-wavy-line" aria-hidden="true" style={{ left: 0, width: '100%', bottom: 0 }} />
      </span>
    )
  }
  if (kind === 'key') {
    return (
      <span className={cx('relative isolate mx-0.5 inline-block px-[3px]', className)} data-mark-figure="key">
        <span className="dm-key-band -z-10" aria-hidden="true" style={{ inset: '-1px 0' }} />
        <Word word={word || 'Topic'} />
      </span>
    )
  }
  return null
}

/** 文の中の記号の文字（▷◁・▷・◁・⬜︎・◯・◇）を、④文型と同じ図形に置きかえて出す（分け方は src/lib/markTextParts.js）。 */
export function MarkText({ children }) {
  if (typeof children !== 'string') return children ?? null
  const parts = markTextParts(children)
  if (parts.every((part) => part.text != null)) return children
  return parts.map((part, index) => (part.kind ? <MarkFigure key={index} kind={part.kind} word={part.word ?? ''} /> : part.text))
}

// 記号の見方の札に出す、記号ごとの見本の語（④文型で図形が付く語の例）。
export const MARK_SAMPLE_WORDS = Object.freeze({
  key: 'Topic',
  wavy: 'should',
  contrast: 'but',
  forward: 'so',
  reason: 'because',
  summary: 'in short',
  add: 'also',
  question: '?',
  example: 'for example',
  ref: 'this',
})

import { memo, useMemo } from 'react'
import { maskSegments, plainPointText } from '../lib/subjectPointMask.js'
import { SubjectText } from './SubjectText.jsx'

// 社会・理科の要点の文。黒塗りのときは、重要語句と出題箇所を黒い帯で隠し、押すとその箇所だけ見える
// （もう一度押すと隠れる）。黒塗りでないときは、隠す箇所を赤い字で読む（requests/2026-12-03-subject-point-blackout.json。押して見えたときも同じ赤。requests/2026-12-04-high-school-common-test-expand.json）。
//   text     … 〖 〗をふくむ文
//   terms    … 単元の重要語句の名前
//   marks    … 本文で出題箇所として隠す語句
//   show     … その要点では隠さずに見せる重要語句
//   idPrefix … 隠す箇所ごとの鍵の頭（revealed の鍵になる）
// 1か所を押したときに描き直すのはその箇所だけにする（単元に100か所をこえる箇所があり、全部を描き直すと押してから見えるまで遅れる）。

const PlainSegment = memo(function PlainSegment({ text }) {
  return <SubjectText>{plainPointText(text)}</SubjectText>
})

const OpenSegment = memo(function OpenSegment({ text, kind, maskKey }) {
  return (
    <span className="subject-mask-open" data-subject-mask-key={maskKey} data-subject-mask-kind={kind}>
      <SubjectText>{text}</SubjectText>
    </span>
  )
})

const MaskSegment = memo(function MaskSegment({ text, kind, maskKey, shown, onToggle }) {
  return (
    <button
      type="button"
      className={shown ? 'subject-mask subject-mask-shown' : 'subject-mask'}
      onClick={() => onToggle(maskKey)}
      aria-pressed={shown}
      aria-label={shown ? `${text}（押すと隠す）` : '隠した語句（押すと見える）'}
      data-subject-mask-key={maskKey}
      data-subject-mask-kind={kind}
      data-subject-mask-shown={shown ? 'true' : 'false'}
    >
      <SubjectText>{text}</SubjectText>
    </button>
  )
})

export function SubjectMaskedText({ text, terms, marks, show, masked, revealed, onToggle, idPrefix }) {
  const segments = useMemo(() => (text ? maskSegments(text, { terms, marks, show }) : []), [text, terms, marks, show])
  return segments.map((segment, index) => {
    if (!segment.hidden) return <PlainSegment key={index} text={segment.text} />
    const maskKey = `${idPrefix}:${index}`
    if (!masked) return <OpenSegment key={index} text={segment.text} kind={segment.kind} maskKey={maskKey} />
    return <MaskSegment key={index} text={segment.text} kind={segment.kind} maskKey={maskKey} shown={revealed.has(maskKey)} onToggle={onToggle} />
  })
}

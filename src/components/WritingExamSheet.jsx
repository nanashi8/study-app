import { Fragment } from 'react'

// 英作文のテーマ別の問題文を、もとにした入試の問題冊子のとおりの並びで描く
// （データは src/data/writing-theme-exams-*.js、requests/2026-12-12-writing-real-exam.json）。
// [[③|英文]] は番号つきの下線、[[~|英文]] は波線、[[|英文]] は番号のない下線。

const MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu

function MarkedText({ text }) {
  const parts = []
  let last = 0
  for (const match of text.matchAll(MARK)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const [, label, body] = match
    const wavy = label === '~'
    parts.push(
      <span key={match.index} data-writing-exam-mark={label || 'line'}>
        {label && !wavy && <span className="mr-0.5 font-sans text-[11px] font-bold text-ink/60">{label}</span>}
        <span className={wavy ? 'underline decoration-wavy decoration-ink/70 underline-offset-4' : 'underline decoration-ink/70 decoration-2 underline-offset-4'}>{body}</span>
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

function Lines({ text }) {
  return text.split('\n').map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      <MarkedText text={line} />
    </Fragment>
  ))
}

function Block({ block }) {
  switch (block.t) {
    case 'text':
      return <p className="text-[13px] font-bold leading-relaxed text-ink/75"><MarkedText text={block.text} /></p>
    case 'ask':
      return (
        <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-[13px] font-bold leading-relaxed text-ink" data-writing-exam-ask>
          <MarkedText text={block.text} />
        </p>
      )
    case 'question':
      return (
        <div className="rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-question>
          {block.label && <p className="mb-1 text-xs font-extrabold text-ink/60">{block.label}</p>}
          <p className="font-serif text-[14px] leading-relaxed text-ink"><Lines text={block.text} /></p>
        </div>
      )
    case 'passage':
      return (
        <div className="rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-passage>
          {block.title && <p className="mb-1.5 text-xs font-extrabold text-ink/70">{block.title}</p>}
          <div className="space-y-2 font-serif text-[14px] leading-relaxed text-ink">
            {block.paras.map((para, index) => (
              <p key={index}>
                {block.numbered && <span className="mr-1 font-sans text-xs font-bold text-ink/55">{index + 1}</span>}
                <Lines text={para} />
              </p>
            ))}
          </div>
        </div>
      )
    case 'chat':
      return (
        <div className="space-y-1.5 rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-chat>
          {block.lines.map(([speaker, line], index) => (
            <p key={index} className="flex gap-2 text-[14px] leading-relaxed text-ink">
              <span className="w-16 shrink-0 text-xs font-extrabold leading-6 text-ink/60">{speaker}</span>
              <span className="min-w-0 flex-1 font-serif"><MarkedText text={line} /></span>
            </p>
          ))}
        </div>
      )
    case 'ads':
      return (
        <div data-writing-exam-ads>
          {block.title && <p className="mb-1 text-xs font-extrabold text-ink/70">{block.title}</p>}
          <div className="space-y-2">
            {block.items.map((item) => (
              <div key={item.title} className="rounded-xl border border-ink/15 px-3 py-2.5 font-serif text-[14px] leading-relaxed text-ink">
                <p className="font-bold">{item.title}</p>
                {item.lines.map((line) => <p key={line}>{line}</p>)}
              </div>
            ))}
          </div>
        </div>
      )
    case 'figures':
      return (
        <div className="space-y-2" data-writing-exam-figures>
          {block.title && <p className="text-xs font-extrabold text-ink/70">{block.title}</p>}
          {block.items.map((item) => (
            <div key={item.title} className="rounded-xl border border-ink/15 px-3 py-2.5">
              <p className="mb-1 text-xs font-bold leading-relaxed text-ink/70">{item.title}</p>
              <table className="w-full text-[13px] text-ink">
                <tbody>
                  {item.rows.map(([label, value]) => (
                    <tr key={label} className="border-t border-ink/5 first:border-t-0">
                      <td className="py-0.5 pr-2">{label}</td>
                      <td className="py-0.5 text-right font-bold tabular-nums">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )
    case 'notes':
      return (
        <p className="text-xs leading-relaxed text-ink/65" data-writing-exam-notes>
          ＊（注）
          {block.items.map(([word, meaning]) => (
            <span key={word} className="ml-2 inline-block">
              <span className="font-serif">{word}</span> {meaning}
            </span>
          ))}
        </p>
      )
    case 'conditions':
      return (
        <div className="text-[13px] font-bold leading-relaxed text-ink/80" data-writing-exam-conditions>
          {block.lead && <p className="font-serif font-normal text-ink">{block.lead}</p>}
          <ol className="mt-1 space-y-1">
            {block.items.map((item, index) => (
              <li key={item} className={block.lead ? 'font-serif font-normal text-ink' : undefined}>
                {block.lead ? item : `${index + 1}. ${item}`}
              </li>
            ))}
          </ol>
        </div>
      )
    case 'starters':
      return (
        <p className="text-[13px] font-bold text-ink/80" data-writing-exam-starters>
          書き出し
          {block.items.map((item) => <span key={item} className="ml-3 font-serif font-normal text-ink">{item}</span>)}
        </p>
      )
    default:
      return null
  }
}

export function WritingExamSheet({ exam }) {
  if (!exam) return null
  return (
    <div className="space-y-3" data-writing-exam>
      <p className="text-xs font-extrabold text-ink/55">{exam.part}</p>
      {exam.blocks.map((block, index) => <Block key={index} block={block} />)}
    </div>
  )
}

import { Fragment } from 'react'
import { LayeredReadingText } from './LayeredReadingText.jsx'
import { writingExamReading, writingExamWordMeaning } from '../lib/writingExamLayers.js'
import { writingTextPieces } from '../lib/writingExamText.js'
import { readingPhraseAt } from '../data/reading-phrase-taps.js'
import { cx } from './ui.jsx'
import { WRITING_THEME_REFERENCES } from '../data/exam-references/english.js'
import { ExamReference } from './ExamReference.jsx'

// 英作文のテーマ別の問題文を、長文読解と同じ段（①語句 ②直訳 ③文型 ④和訳）で描く
// （requests/2026-12-13-writing-exam-layers.json）。並びは問題冊子のとおりで、
// 日本語の指示・導入の文・注・条件はどの段でもそのまま出し、英文のまとまりだけを段に合わせて描く。
// 英文のまとまりは writingExamUnits と同じ順に、問題文を前から読みながら番号を振る。

const LINE = 'text-left'
const MARK = /\[\[([^|\]]*)\|([^\]]+)\]\]/gu

// 日本語の文字列の中の下線の印（京都大学の「どちらかの主張を選択し」など）を描く。
function PlainMarked({ text }) {
  const parts = []
  let last = 0
  for (const match of text.matchAll(MARK)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const [, label, body] = match
    parts.push(
      <span key={match.index} data-writing-exam-mark={label || 'line'}>
        {label && label !== '~' && <span className="mr-0.5 text-[11px] font-bold text-ink/60">{label}</span>}
        <span className={label === '~' ? 'underline decoration-wavy underline-offset-4' : 'underline decoration-2 underline-offset-4'}>{body}</span>
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function WritingExamLayered({ exerciseId, exam, view, blocks = null }) {
  const units = writingExamReading(exerciseId)
  let cursor = 0
  const shownBlocks = new Set(blocks ?? exam.blocks.map((_, index) => index))

  const analysisFor = (index) => ({ structure: units[index]?.structure ?? null })
  const literalFor = (index) => units[index]?.literal ?? []
  const resolveWord = (key) => writingExamWordMeaning(key)

  // 1つの文字列：日本語の頭はそのまま、英文のまとまりは段に合わせて描く。
  const english = (text, { lineClass = LINE, headClass = '' } = {}) => {
    const { head, sentences } = writingTextPieces(text)
    const items = sentences.map(() => {
      const unit = units[cursor]
      cursor += 1
      return { index: unit.index, sentence: { en: unit.en, ja: unit.ja, display: unit.display } }
    })
    if (!items.length) return <span className={headClass}><PlainMarked text={text} /></span>
    return (
      <>
        {head && <span className={cx('text-[13px] font-bold text-ink/75', headClass)}><PlainMarked text={head} /></span>}
        <LayeredReadingText
          view={view}
          paragraphs={[items]}
          analysisFor={analysisFor}
          literalFor={literalFor}
          resolveWord={resolveWord}
          contextId={`writing:${exerciseId}`}
          // junior high school（中学校）のように2語以上で1つの名詞になる語の並びを、長文と同じ表から曲線でつなぐ
          // （requests/2026-12-17-compound-noun-gloss.json）。
          phraseAt={(index, wordIndex) => readingPhraseAt(`writing:${exerciseId}`, index, wordIndex)}
          paragraphClassName={lineClass}
          spacing="space-y-0"
          className="text-[15px]"
        />
      </>
    )
  }

  const block = (item, blockIndex) => {
    switch (item.t) {
      case 'text':
      case 'ask':
        return (
          <div key={blockIndex} className={item.t === 'ask' ? 'rounded-xl bg-brand-50 px-3 py-2.5' : ''} data-writing-exam-ask={item.t === 'ask' || undefined}>
            <div className="text-[13px] font-bold leading-relaxed text-ink">{english(item.text, { lineClass: LINE })}</div>
          </div>
        )
      case 'question':
        return (
          <div key={blockIndex} className="rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-question>
            {item.label && english(item.label, { lineClass: 'text-xs font-extrabold text-ink/60' })}
            {english(item.text)}
          </div>
        )
      case 'passage':
        return (
          <div key={blockIndex} className="space-y-3 rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-passage>
            {item.title && <div className="text-xs font-extrabold text-ink/70">{english(item.title, { lineClass: LINE })}</div>}
            {item.paras.map((para, index) => (
              <div key={index} className="flex gap-1">
                {item.numbered && <span className="pt-1 text-xs font-bold text-ink/55">{index + 1}</span>}
                <div className="min-w-0 flex-1">{english(para, { lineClass: item.numbered ? LINE : undefined })}</div>
              </div>
            ))}
          </div>
        )
      case 'chat':
        return (
          <div key={blockIndex} className="space-y-3 rounded-xl border border-ink/15 px-3 py-2.5" data-writing-exam-chat>
            {item.lines.map(([speaker, line], index) => (
              <div key={index}>
                <p className="text-xs font-extrabold text-ink/60">{speaker}</p>
                {english(line)}
              </div>
            ))}
          </div>
        )
      case 'ads':
        return (
          <div key={blockIndex} className="space-y-2" data-writing-exam-ads>
            {item.title && <p className="text-xs font-extrabold text-ink/70">{item.title}</p>}
            {item.items.map((ad, index) => (
              <div key={index} className="space-y-1 rounded-xl border border-ink/15 px-3 py-2.5">
                <div className="font-bold">{english(ad.title)}</div>
                {ad.lines.map((line, lineIndex) => <Fragment key={lineIndex}>{english(line)}</Fragment>)}
              </div>
            ))}
          </div>
        )
      case 'figures':
        return (
          <div key={blockIndex} className="space-y-2" data-writing-exam-figures>
            {item.title && <p className="text-xs font-extrabold text-ink/70">{item.title}</p>}
            {item.items.map((figure, index) => (
              <div key={index} className="space-y-1 rounded-xl border border-ink/15 px-3 py-2.5">
                <div className="text-xs font-bold text-ink/70">{english(figure.title)}</div>
                {figure.unit && <p className="text-[11px] font-bold text-ink/55">{figure.unit}</p>}
                {figure.rows.map(([label, value], rowIndex) => (
                  <div key={rowIndex} className="flex items-start gap-2 border-t border-ink/5 pt-1 first:border-t-0">
                    <div className="min-w-0 flex-1">{english(label)}</div>
                    <span className="shrink-0 pt-1 text-[13px] font-bold tabular-nums text-ink">{value}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )
      case 'notes':
        return (
          <p key={blockIndex} className="text-xs leading-relaxed text-ink/65" data-writing-exam-notes>
            ＊（注）
            {item.items.map(([word, meaning]) => (
              <span key={word} className="ml-2 inline-block"><span className="font-serif">{word}</span> {meaning}</span>
            ))}
          </p>
        )
      case 'conditions':
        return (
          <div key={blockIndex} className="space-y-1 text-[13px] font-bold leading-relaxed text-ink/80" data-writing-exam-conditions>
            {item.lead && english(item.lead)}
            {item.items.map((condition, index) => (
              <div key={index} className="flex gap-1">
                {!item.lead && <span>{index + 1}.</span>}
                <div className="min-w-0 flex-1">{english(condition)}</div>
              </div>
            ))}
          </div>
        )
      case 'starters':
        return (
          <p key={blockIndex} className="text-[13px] font-bold text-ink/80" data-writing-exam-starters>
            書き出し
            {item.items.map((start) => <span key={start} className="ml-3 font-serif font-normal text-ink">{start}</span>)}
          </p>
        )
      default:
        return null
    }
  }

  // まとまりの番号を問題文の順に振るため、見せないブロックも前から読み進める（描かないだけ）。
  const out = exam.blocks.map((item, blockIndex) => {
    const node = block(item, blockIndex)
    return shownBlocks.has(blockIndex) ? node : null
  })
  return (
    <div className="space-y-3" data-writing-exam data-writing-exam-layered={view}>
      <ExamReference name={WRITING_THEME_REFERENCES[exerciseId]} className="" />
      {out}
    </div>
  )
}

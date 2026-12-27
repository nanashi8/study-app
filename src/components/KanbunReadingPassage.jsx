import { Fragment } from 'react'
import { kanbunReadingTargetPieces } from '../data/kanbun-readings.js'
import { kanbunPlainText } from '../lib/kanbun-marks.js'
import { KanbunMarkedText } from './KanbunMarkedText.js'

const Ruby = ({ segments }) => segments.map((segment, index) => (
  segment.reading ? (
    <ruby key={index} className="koten-ruby" aria-label={`${segment.text}（${segment.reading}）`}>
      {segment.text}
      <rp>（</rp>
      <rt>{segment.reading}</rt>
      <rp>）</rp>
    </ruby>
  ) : <Fragment key={index}>{segment.text}</Fragment>
))

/**
 * 漢文の読解の本文。答える前は、傍線部だけ訓点を外した白文にする（送り仮名や返り点が答えになるため）。
 * 答えたあとは、訓点を戻し、行ごとに書き下し文と現代語訳を添える。
 */
export function KanbunReadingPassage({ passage, target, revealed = false }) {
  const pieces = kanbunReadingTargetPieces(passage.lines, target)
  return (
    <section className="rounded-3xl bg-white p-4 shadow-card" data-kanbun-reading-passage={passage.id}>
      <p className="text-[11px] font-bold text-ink/45">{passage.genre}・{passage.source}</p>
      <h2 className="mt-0.5 font-display text-lg font-extrabold text-ink">{passage.title}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{passage.lead}</p>
      <div className="mt-3 space-y-3">
        {passage.lines.map((line, index) => (line.omitted ? (
          <p key={index} className="text-center text-xs font-bold text-ink/40">（中略）</p>
        ) : (
          <div key={index} data-kanbun-reading-line>
            <div className="flex flex-wrap items-start gap-y-2 text-ink">
              {pieces[index].map((piece, pieceIndex) => (piece.target ? (
                <span
                  key={pieceIndex}
                  className="border-b-2 border-rose-500 bg-rose-50/70"
                  data-kanbun-reading-target={kanbunPlainText(piece.text)}
                >
                  <KanbunMarkedText
                    marked={revealed ? piece.text : kanbunPlainText(piece.text)}
                    size="sm"
                    align="start"
                    showLegend={false}
                    inline
                  />
                </span>
              ) : (
                <KanbunMarkedText key={pieceIndex} marked={piece.text} size="sm" align="start" showLegend={false} inline />
              )))}
            </div>
            {revealed && (
              <div className="mt-1 border-l-2 border-rose-100 pl-3">
                <p className="font-serif text-sm font-bold leading-loose text-ink/75"><Ruby segments={line.ruby} /></p>
                <p className="text-xs font-bold leading-relaxed text-ink/55">{line.translation}</p>
              </div>
            )}
          </div>
        )))}
      </div>
      <dl className="mt-4 space-y-1 rounded-2xl bg-paper p-3 text-xs font-bold leading-relaxed">
        {passage.notes.map((note) => (
          <div key={note.term} className="flex gap-2">
            <dt className="shrink-0 text-ink/75">{note.term}</dt>
            <dd className="text-ink/55">{note.meaning}</dd>
          </div>
        ))}
      </dl>
      {revealed && (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-xs font-bold leading-relaxed text-amber-950/75">{passage.summary}</p>
      )}
    </section>
  )
}

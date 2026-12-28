import { useState } from 'react'
import { PRONUNCIATION_GUIDES, pronunciationGuideFor, sameTypeGuideIds } from '../data/pronunciation-guides.js'
import { getWord } from '../data/vocab.js'
import { ChevronDown, ChevronUp } from './Icons.jsx'
import { cx } from './ui.jsx'

// 発音のしくみ（強勢・言わない音節・読まない文字・落ちやすい子音）の解説（2026-12-16 に試作、12-28 に公開）。
// 最初から見せるのは図とその語の説明だけ。型の解説は同じ型の語で同じ文なので、押したときだけ開く。
// 英単語のカード（暗記カードと辞書ページ）の開いた面に出す。中身は src/data/pronunciation-guides.js。

const BEAT_DOT = {
  1: 'h-4 w-4 bg-rose-500',
  2: 'h-3 w-3 bg-amber-400',
  0: 'h-2 w-2 bg-ink/25',
}

const BEAT_TEXT = {
  1: 'text-lg font-extrabold text-rose-600',
  2: 'text-base font-extrabold text-amber-600',
  0: 'text-base font-bold text-ink/45',
}

// marked の [ ] で囲んだ文字を、言わない文字として薄く消して見せる。
function MarkedSpelling({ marked }) {
  const parts = marked.split(/(\[[^\]]+\])/).filter(Boolean)
  return (
    <span className="font-display text-xl font-extrabold tracking-wide text-ink" data-pronunciation-marked>
      {parts.map((part, index) =>
        part.startsWith('[') ? (
          <span key={index} className="text-rose-300 line-through decoration-rose-500 decoration-2" data-pronunciation-silent>
            {part.slice(1, -1)}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </span>
  )
}

function Beats({ beats }) {
  return (
    <div className="flex flex-wrap items-end gap-2" data-pronunciation-beats>
      {beats.map(([text, stress], index) => (
        <span key={index} className="flex flex-col items-center">
          <span className={cx('mb-1 rounded-full', BEAT_DOT[stress])} />
          <span className={cx('font-display leading-none', BEAT_TEXT[stress])}>{text}</span>
        </span>
      ))}
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div>
      <p className="text-[11px] font-extrabold text-sky-700">{label}</p>
      <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/80" data-explain-exempt="発音の音節">{children}</p>
    </div>
  )
}

// 強勢の図を2つ並べて比べる（仲間の語どうし、または名詞と動詞）。
function Compare({ rows }) {
  return (
    <div className="space-y-2 rounded-xl bg-white px-3 py-2.5" data-pronunciation-pair>
      {rows.map(({ key, beats, label }) => (
        <div key={key} className="flex items-end justify-between gap-2">
          <Beats beats={beats} />
          <span className="shrink-0 text-xs font-bold text-ink/60">{label}</span>
        </div>
      ))}
      <Legend beats={rows.flatMap((row) => row.beats)} />
    </div>
  )
}

function Legend({ beats, children = null }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-ink/50">
      <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />{'強く言う'}</span>
      {beats.some(([, stress]) => stress === 2) && (
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" />{'少し強く'}</span>
      )}
      <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-ink/25" />{'弱く短く'}</span>
      {children}
    </div>
  )
}

export function PronunciationGuide({ word, onWord = null }) {
  const [open, setOpen] = useState(false)
  const guide = pronunciationGuideFor(word)
  if (!guide) return null
  const info = guide.typeInfo
  const pair = guide.pair ? PRONUNCIATION_GUIDES[guide.pair] : null
  const pairWord = guide.pair ? getWord(guide.pair) : null
  const others = sameTypeGuideIds(word.id).map((id) => getWord(id)).filter(Boolean)
  const compare = guide.forms
    ? guide.forms.map(([pos, meaning, beats]) => ({ key: pos, beats, label: `${pos}「${meaning}」` }))
    : pair && pairWord
      ? [[word, guide], [pairWord, pair]].map(([item, itemGuide]) => ({ key: item.id, beats: itemGuide.beats, label: item.meanings[0] }))
      : null
  const hasSilent = guide.marked.includes('[')

  return (
    <div className="space-y-3 rounded-2xl bg-sky-50 px-4 py-3 text-left ring-1 ring-sky-100" data-pronunciation-guide={word.id}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold text-sky-700">発音のしくみ</span>
        <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[11px] font-extrabold text-white">{info.label}</span>
      </div>

      {compare ? <Compare rows={compare} /> : (
        <div className="space-y-2 rounded-xl bg-white px-3 py-2.5">
          {hasSilent && <MarkedSpelling marked={guide.marked} />}
          <Beats beats={guide.beats} />
          <Legend beats={guide.beats}><span>{`${guide.beats.length}音節`}</span></Legend>
          {guide.spoken && (
            <p className="text-xs font-bold text-ink/60" data-explain-exempt="発音記号">
              {'ふつうの言い方 '}<span className="font-display text-sm text-ink">{guide.spoken}</span>
              {word.phonetic && <span className="text-ink/40">{`（辞書の記号 ${word.phonetic}）`}</span>}
            </p>
          )}
        </div>
      )}

      {/* 英字は音節の切れ端と発音記号なので、解説の英単語のリンクは付けない。 */}
      <p className="text-sm font-bold leading-relaxed text-ink" data-pronunciation-note-text data-explain-exempt="発音の音節">{guide.note}</p>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-1 text-left text-sm font-extrabold text-sky-800 active:scale-[0.99]"
        data-pronunciation-more
      >
        <span>{'くわしい説明'}</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && (
        <div className="space-y-3" data-pronunciation-type-text>
          <div className="space-y-2">
            <Row label="何が起きるか">{info.what}</Row>
            <Row label="なぜ起きるか">{info.why}</Row>
            <Row label="聞き取り・書き取りのコツ">{info.tip}</Row>
          </div>

          {others.length > 0 && (
            <div>
              <p className="text-[11px] font-extrabold text-sky-700">{'同じ型の語'}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {others.map((other) =>
                  onWord ? (
                    <button
                      key={other.id}
                      type="button"
                      onClick={() => onWord(other.id)}
                      className="rounded-lg bg-white px-2 py-0.5 text-sm font-extrabold text-sky-800 ring-1 ring-sky-200 active:scale-95"
                      data-pronunciation-same={other.id}
                    >
                      {other.word}
                    </button>
                  ) : (
                    <span key={other.id} className="rounded-lg bg-white px-2 py-0.5 text-sm font-extrabold text-sky-800 ring-1 ring-sky-200">
                      {other.word}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

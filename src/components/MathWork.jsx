import { useEffect, useRef } from 'react'
import { fillLineIndexes, fillTex, judgeLine, lineMarks, lockedTiles, solvedTex, tileOrder, workLinesDone } from '../lib/mathWork.js'
import { examQuestionParts } from '../lib/mathExam.js'
import { ChoiceExplanations } from './ChoiceExplanations.jsx'
import { MathBlock, MathInline, MathText } from './MathText.jsx'
import { Lightbulb, Refresh } from './Icons.jsx'
import { cx } from './ui.jsx'

// 入試演習の問題の欄に出す小問の問いと選択肢。これがないと、問題文の「次の式」「⓪〜②から選びなさい」が何を指すか分からない。
export function MathExamQuestionParts({ problem }) {
  const parts = examQuestionParts(problem)
  if (!parts.length) return null
  return (
    <ol className="mt-3 space-y-3 text-[15px] font-bold leading-relaxed text-ink" data-math-exam-parts>
      {parts.map((part, index) => (
        <li key={index} data-math-exam-part={index}>
          {part.q && (
            <div className="flex gap-2">
              {part.number && <span className="shrink-0 text-violet-700">{part.number}</span>}
              <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-0.5"><MathText>{part.q}</MathText></span>
            </div>
          )}
          {part.options.length > 0 && (
            <ul className="mt-1.5 space-y-1 rounded-xl bg-paper px-3 py-2 text-sm" data-math-exam-options>
              {part.options.map((option) => (
                <li key={option.mark} className="flex gap-2">
                  <span className="shrink-0 text-ink/60">{option.mark}</span>
                  <span className="min-w-0 flex-1"><MathText>{option.text}</MathText></span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  )
}

// 計算の経過の穴埋め（lib/mathWork.js）。誘導問題と入試演習で同じ部品を使う。
//   解いた行は消えずに上へ積み上がり、式の経過を続けて読める。本文（MathWorkSteps）には式・考え方・まちがいの説明だけを出し、
//   いまの行の空所①②…・タイル・ヒントは、画面下部の動かない欄（MathWorkControls）に出す（2026-12-25）。
//   考え方は行ごとのヒントボタンを押したときだけ開く。空所が全部埋まるとその場で答え合わせをし、合っていれば次の行へ進む。まちがえたタイルは
//   どんな計算・勘ちがいでその値になるかを出して入れ直させる。答え合わせのあと（reviewed）は全行の考え方と全タイルの説明。
//
// state[行] = { placed: [タイルの教材の番号], tries: [[○×…], …], solved, hint }（親が持つ）。
export function MathWorkSteps({ problemId, lines, state = {}, reviewed = false }) {
  const fills = fillLineIndexes(lines)
  const done = workLinesDone(lines, state)
  const current = reviewed ? null : fills[done] ?? null
  // いまの行までを出す（答え合わせのあとは全行）。
  const shownUntil = reviewed || current === null ? lines.length : current + 1

  return (
    <section className="mt-3 rounded-2xl bg-white p-3.5 shadow-card" aria-label="計算の経過" data-math-work>
      <p className="text-[11px] font-extrabold text-violet-700">
        {reviewed ? '計算の経過' : `計算の経過（空所のある行 ${Math.min(done + 1, fills.length)}/${fills.length}）`}
      </p>
      <ol className="mt-1.5 space-y-2">
        {lines.slice(0, shownUntil).map((line, lineIndex) => {
          if (line.given) {
            return (
              <li key={lineIndex} data-math-work-given={lineIndex}>
                <MathBlock tex={line.tex} className="overflow-x-auto text-left text-ink [&_.katex]:text-[1.1rem]" />
              </li>
            )
          }
          const lineState = state[lineIndex] ?? {}
          if (lineIndex !== current) {
            return (
              <li key={lineIndex} data-math-work-solved={lineIndex}>
                <MathBlock tex={solvedTex(line)} className="overflow-x-auto text-left text-ink [&_.katex]:text-[1.1rem]" />
              </li>
            )
          }
          return (
            <li key={lineIndex}>
              <CurrentLine line={line} lineIndex={lineIndex} lineState={lineState} first={lineIndex === fills[0]} />
            </li>
          )
        })}
      </ol>
      {/* 解き終わりのあとは、経過を続けて読めるように式を並べてから、行ごとの考え方と全タイルの説明を出す。 */}
      {reviewed && (
        <div className="mt-3 space-y-3 border-t border-violet-100 pt-3" data-math-work-reviews>
          <p className="text-[11px] font-extrabold text-violet-700">行ごとの考え方とタイルの説明</p>
          {fills.map((lineIndex) => (
            <ReviewedLine key={lineIndex} line={lines[lineIndex]} lineIndex={lineIndex} lineState={state[lineIndex] ?? {}} problemId={problemId} />
          ))}
        </div>
      )}
    </section>
  )
}

// 本文に出す、いまの行：式（入れたタイルが空所に入る）・開いた考え方・まちがえたタイルの説明。
function CurrentLine({ line, lineIndex, lineState, first }) {
  const ref = useRef(null)
  const placed = lineState.placed ?? []
  const placedKey = placed.join(',')
  const marks = lineMarks(lineState)
  const wrongTiles = marks.length ? placed.filter((tileIndex, slot) => marks[slot] === false) : []
  const tries = lineState.tries?.length ?? 0
  const hint = Boolean(lineState.hint)

  // 選択肢は画面下部にあるので、行が進む・タイルを入れる・ヒントを開く・答え合わせをするたびに、この行が見える所まで送る。
  // 開いたばかりの1行目では、先に問題文を読むので動かさない。
  const touched = !first || placed.length > 0 || tries > 0 || hint
  useEffect(() => {
    if (touched) ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [touched, placedKey, tries, hint])

  return (
    <div ref={ref} className="scroll-my-3 rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-3" data-math-work-current={lineIndex}>
      <MathBlock
        tex={fillTex(line.tex, placed.map((tileIndex) => line.tiles[tileIndex]?.label), marks)}
        className="overflow-x-auto text-left text-ink [&_.katex]:text-[1.25rem]"
      />

      {lineState.hint ? (
        <div className="mt-2 flex gap-2 rounded-xl bg-hint-soft px-3 py-2 text-sm font-bold leading-relaxed text-amber-950/85" data-math-work-hint>
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-600" />
          <span className="min-w-0 flex-1">
            <span className="mr-1 text-[11px] font-extrabold text-amber-700">考え方</span>
            <MathText>{line.why}</MathText>
          </span>
        </div>
      ) : null}

      {/* まちがえたタイルは、どんな計算・勘ちがいでその値になるかを出す。 */}
      {wrongTiles.length > 0 && (
        <div className="mt-2 space-y-1.5" data-math-work-wrong>
          {wrongTiles.map((tileIndex) => (
            <p key={tileIndex} className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold leading-relaxed text-rose-900/85">
              <MathInline tex={line.tiles[tileIndex].label} className="mr-1.5" />
              <MathText>{line.tiles[tileIndex].note}</MathText>
            </p>
          ))}
          <p className="px-1 text-[11px] font-bold text-rose-700/80">{'画面の下から、別のタイルを選び直そう。'}</p>
        </div>
      )}
    </div>
  )
}

// 選択肢と同じ並びの右端に置く「わからない」。数学の解く画面3つで同じ形（正解の候補と見分けられるよう、点線の枠にする）。
export function MathUnknownButton({ onClick, ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-auto inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-ink/25 px-3 text-sm font-extrabold text-ink/65 active:bg-ink/5"
      {...rest}
    >
      わからない
    </button>
  )
}

// 画面下部の動かない欄に出す、いまの行の選択肢：空所①②…・ヒント・タイル。unknown は画面の「わからない」ボタン。
// 最後の空所にタイルを入れると行が進み、同じ場所に次の行のタイルが出る。二度押しの2回目で次の行を答えないよう、進んだ直後のひと押しは受けない。
const ADVANCE_GUARD_MS = 300
export function MathWorkControls({ problemId, lines, state = {}, onPlace, onRemove, onClear, onHint, unknown = null }) {
  const lineIndex = fillLineIndexes(lines)[workLinesDone(lines, state)]
  const line = lines[lineIndex]
  const shownLine = useRef(lineIndex)
  const advancedAt = useRef(-Infinity)
  useEffect(() => {
    if (shownLine.current === lineIndex) return
    shownLine.current = lineIndex
    advancedAt.current = performance.now()
  }, [lineIndex])
  if (!line) return unknown
  const lineState = state[lineIndex] ?? {}
  const placed = lineState.placed ?? []
  const marks = lineMarks(lineState)
  const order = tileOrder(problemId, lineIndex, line.tiles.length)
  const locked = lockedTiles(lineState)

  return (
    <div className="space-y-2" role="group" aria-label="いまの行の選択肢" data-math-work-controls={lineIndex}>
      {/* 空所①②…。押すと入れたタイルを外す。 */}
      <div className="flex items-center gap-2" data-math-work-slots>
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          {line.blanks.map((_, slot) => {
            const tileIndex = placed[slot]
            const has = tileIndex != null
            const mark = marks[slot]
            return (
              <button
                key={slot}
                type="button"
                disabled={!has}
                onClick={() => onRemove?.(lineIndex, slot)}
                data-math-work-slot={slot}
                className={cx(
                  'inline-flex min-h-11 min-w-[3.25rem] shrink-0 items-center justify-center gap-1 rounded-xl border-2 px-3 py-1 font-bold transition-all',
                  !has && 'border-dashed border-violet-200 text-ink/30',
                  has && mark === undefined && 'border-violet-400 bg-violet-500 text-white active:scale-95',
                  mark === true && 'border-emerald-400 bg-correct-soft text-emerald-700',
                  mark === false && 'border-rose-400 bg-wrong-soft text-rose-600',
                )}
              >
                <span className="text-[10px] opacity-60">{['①', '②', '③'][slot]}</span>
                {has ? <MathInline tex={line.tiles[tileIndex].label} /> : <span>□</span>}
              </button>
            )
          })}
        </div>
        {line.blanks.length > 1 && placed.length > 0 && (
          <button
            type="button"
            onClick={() => onClear?.(lineIndex)}
            className="min-h-11 shrink-0 px-1 text-sm font-extrabold text-ink/60 active:text-ink"
          >
            <Refresh size={16} className="inline" /> 外す
          </button>
        )}
        <button
          type="button"
          disabled={Boolean(lineState.hint)}
          onClick={() => onHint?.(lineIndex)}
          aria-label="ヒント：考え方を見る"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-amber-300 px-3 text-xs font-extrabold text-amber-800 active:scale-[0.98] disabled:opacity-40"
          data-math-work-hint-button
        >
          <Lightbulb size={14} /> ヒント
        </button>
      </div>

      {/* タイルと「わからない」を同じ並びに置き、段を増やさない（2026-12-25）。多いとき・長いときは、この欄の中だけを送る。 */}
      <div className="flex max-h-[36dvh] flex-wrap items-center gap-2 overflow-y-auto p-0.5" data-math-work-tiles>
        {order.map((tileIndex) => (
          <button
            key={tileIndex}
            type="button"
            disabled={locked.has(tileIndex)}
            onClick={() => {
              if (performance.now() - advancedAt.current >= ADVANCE_GUARD_MS) onPlace?.(lineIndex, tileIndex)
            }}
            data-math-work-tile={tileIndex}
            className={cx(
              'min-h-11 max-w-full overflow-x-auto rounded-xl bg-white px-3.5 py-1.5 font-bold text-ink shadow-card ring-1 ring-violet-200 transition-transform active:scale-95 active:bg-violet-50',
              locked.has(tileIndex) && 'opacity-30',
            )}
          >
            <MathInline tex={line.tiles[tileIndex].label} />
          </button>
        ))}
        {unknown}
      </div>
    </div>
  )
}

function ReviewedLine({ line, lineIndex, lineState, problemId }) {
  const chosen = new Set((lineState.placedHistory ?? []).flat())
  const order = tileOrder(problemId, lineIndex, line.tiles.length)
  return (
    <div className="space-y-1.5" data-math-work-review={lineIndex}>
      <MathBlock tex={solvedTex(line)} className="overflow-x-auto text-left text-ink [&_.katex]:text-[1rem]" />
      <p className="rounded-xl bg-hint-soft px-3 py-2 text-xs font-bold leading-relaxed text-amber-950/85">
        <span className="mr-1 text-[11px] font-extrabold text-amber-700">考え方</span>
        <MathText>{line.why}</MathText>
      </p>
      <ChoiceExplanations
        title={`タイルの説明（${line.tiles.length}枚すべて）`}
        name={`math-work-${lineIndex}`}
        renderText={(text) => <MathText>{text}</MathText>}
        rows={order.map((tileIndex) => ({
          id: String(tileIndex),
          heading: <MathInline tex={line.tiles[tileIndex].label} />,
          body: line.tiles[tileIndex].note,
          correct: line.tiles[tileIndex].blank !== null,
          chosen: chosen.has(tileIndex),
        }))}
      />
    </div>
  )
}

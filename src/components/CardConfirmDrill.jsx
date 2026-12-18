import { useEffect, useMemo, useRef, useState } from 'react'
import { currentContentSettings } from '../store/useStore.js'
import { quizMeaning } from '../data/compact.js'
import { spellingTiles } from '../lib/spellingPuzzle.js'
import { confirmDrillPuzzle, confirmRoundShowsModel } from '../lib/confirmDrill.js'
import { normalizeConfirmRounds } from '../lib/confirmRounds.js'
import { MeaningText } from './MeaningText.jsx'
import { Lightbulb } from './Icons.jsx'
import { Button, cx } from './ui.jsx'

// 1回並べ終えてから次の回へ移るまでの間。並べ終えた枠を目で確かめられるようにする。
const ROUND_PAUSE_MS = 600

const headingOf = (item, engine) => (engine === 'phrase' ? item.phrase : item.word)

// 構文の例文は和訳、ほかは意味（スペルのテストと同じ）。
const meaningOf = (item, engine) => (
  engine === 'phrase' && item.category === 'grammar-example'
    ? item.example?.ja ?? item.meaning
    : quizMeaning(item)
)

/** 暗記カードの「まだ」「覚えた」と並べる「確認」のボタン。 */
export function ConfirmDrillButton({ onClick, className = '', ...props }) {
  return (
    <Button
      variant="hint"
      size="lg"
      onClick={onClick}
      data-card-confirm-open
      className={cx('whitespace-nowrap px-1 text-base', className)}
      {...props}
    >
      確認✍️
    </Button>
  )
}

// 枠。置いた文字は見せ、次に置く枠は色で示す。記号は枠にせずそのまま見せる。
function DrillSlots({ puzzle, placed }) {
  let slotIndex = 0
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-2" data-confirm-slots>
      {puzzle.words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-flex max-w-full flex-wrap items-end justify-center gap-0.5">
          {word.cells.map((cell, cellIndex) => {
            if (!cell.slot) {
              return (
                <span key={cellIndex} className="px-0.5 font-display text-xl font-extrabold text-ink/70">
                  {cell.char}
                </span>
              )
            }
            const position = slotIndex
            slotIndex += 1
            const filled = position < placed
            const isNext = position === placed
            return (
              <span
                key={cellIndex}
                data-confirm-slot={filled ? 'filled' : isNext ? 'next' : 'empty'}
                className={cx(
                  'grid h-10 w-7 place-items-center rounded-lg border-b-4 font-display text-xl font-extrabold',
                  filled
                    ? 'border-brand-400 bg-brand-50 text-ink'
                    : isNext
                      ? 'border-sky-500 bg-sky-100'
                      : 'border-slate-300 bg-slate-100',
                )}
              >
                {filled ? cell.char : ''}
              </span>
            )
          })}
        </span>
      ))}
    </div>
  )
}

/**
 * 「確認」の練習。スペルを決めた回数だけ並べ（1回目だけ見本あり）、黒塗りの意味を押して思い出せたか確かめ、
 * 「確認」ボタンで終える。onComplete で画面が「まだ」と記録し、onCancel では何も記録せずカードへ戻る。
 */
export function CardConfirmDrill({ item, engine, onComplete, onCancel }) {
  // 練習の途中で下部の枠の回数を変えても、始めたときの回数で数える。
  const [rounds] = useState(() => normalizeConfirmRounds(currentContentSettings().confirmRounds))
  const puzzle = useMemo(() => confirmDrillPuzzle(item, engine), [item, engine])
  const [round, setRound] = useState(0)
  const [placed, setPlaced] = useState(0)
  const [used, setUsed] = useState(() => new Set())
  const [shake, setShake] = useState(null)
  const [meaningShown, setMeaningShown] = useState(false)
  const [step, setStep] = useState('spell')
  const tilesByRound = useRef({})
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const tiles = useMemo(() => {
    if (!puzzle) return []
    if (!tilesByRound.current[round]) tilesByRound.current[round] = spellingTiles(puzzle)
    return tilesByRound.current[round]
  }, [puzzle, round])

  if (!puzzle) return null
  const heading = headingOf(item, engine)
  const roundDone = placed >= puzzle.answer.length

  const finishRound = () => {
    timer.current = setTimeout(() => {
      if (round + 1 >= rounds) {
        setStep('meaning')
        return
      }
      setRound(round + 1)
      setPlaced(0)
      setUsed(new Set())
      setShake(null)
    }, ROUND_PAUSE_MS)
  }

  const place = (tile) => {
    const next = placed + 1
    setPlaced(next)
    setUsed((current) => new Set(current).add(tile.id))
    if (next >= puzzle.answer.length) finishRound()
  }

  const press = (tile) => {
    if (roundDone || used.has(tile.id)) return
    if (tile.char !== puzzle.answer[placed]) {
      setShake({ id: tile.id, at: Date.now() })
      return
    }
    place(tile)
  }

  // ヒントは次の枠へ正しい1文字を入れる。練習なので記録には関わらない。
  const hint = () => {
    if (roundDone) return
    const tile = tiles.find((candidate) => candidate.char === puzzle.answer[placed] && !used.has(candidate.id))
    if (tile) place(tile)
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto px-4 py-4" data-card-confirm-drill data-card-confirm-step={step}>
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-amber-800">確認の書き取り</p>
        <button
          type="button"
          onClick={onCancel}
          data-card-confirm-cancel
          className="min-h-9 rounded-lg px-2 text-xs font-extrabold text-ink/50 underline decoration-ink/25 underline-offset-4 active:bg-ink/5"
        >
          カードへ戻る
        </button>
      </div>

      {step === 'spell' ? (
        <>
          <div className="mx-auto mt-2 flex w-full max-w-xl flex-col items-center rounded-[2rem] bg-white p-5 text-center shadow-card">
            <p className="text-xs font-extrabold text-ink/55" data-card-confirm-round={round + 1}>
              {round + 1}回目／{rounds}回
            </p>
            {confirmRoundShowsModel(round) ? (
              <div className="mt-2" data-card-confirm-model>
                <p className="text-[11px] font-extrabold text-ink/45">見本</p>
                <p lang="en" className="font-display text-2xl font-extrabold leading-snug text-ink">{heading}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm font-extrabold text-ink/55">見本なしで思い出して並べよう</p>
            )}
            <div className="mt-4 w-full">
              <DrillSlots puzzle={puzzle} placed={placed} />
            </div>
          </div>
          <div className="mx-auto mt-4 w-full max-w-xl">
            <div className="flex flex-wrap justify-center gap-2" data-card-confirm-tiles>
              {tiles.map((tile) => {
                const isUsed = used.has(tile.id)
                const shaking = shake?.id === tile.id
                return (
                  <button
                    key={`${round}-${tile.id}-${shaking ? shake.at : 0}`}
                    type="button"
                    disabled={isUsed || roundDone}
                    onClick={() => press(tile)}
                    onAnimationEnd={() => setShake((current) => (current?.id === tile.id ? null : current))}
                    data-confirm-tile={tile.char}
                    data-confirm-tile-used={isUsed ? 'true' : undefined}
                    className={cx(
                      'grid h-14 w-12 place-items-center rounded-xl border-2 font-display text-2xl font-extrabold transition-all',
                      isUsed
                        ? 'border-transparent bg-paper text-transparent'
                        : 'border-brand-100 bg-white text-ink shadow-sm active:scale-95 active:bg-brand-50',
                      shaking && 'animate-shake border-rose-400 bg-wrong-soft text-rose-700',
                    )}
                  >
                    {tile.char}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={hint}
              disabled={roundDone}
              data-card-confirm-hint
              className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-2xl border-2 border-amber-300 bg-hint-soft px-4 py-3 text-sm font-extrabold text-amber-800 transition-all active:scale-95 disabled:opacity-40"
            >
              <Lightbulb size={16} className="text-amber-500" /> ヒント
            </button>
          </div>
        </>
      ) : (
        <div className="mx-auto mt-2 flex w-full max-w-xl flex-col items-center rounded-[2rem] bg-white p-5 text-center shadow-card">
          <p lang="en" className="font-display text-2xl font-extrabold leading-snug text-ink">{heading}</p>
          <p className="mt-3 text-sm font-extrabold text-ink/55">意味を思い出してから、黒塗りを押して確かめよう</p>
          <button
            type="button"
            onClick={() => setMeaningShown(true)}
            aria-pressed={meaningShown}
            aria-label={meaningShown ? '意味' : '黒塗りの意味。押すと見える'}
            data-card-confirm-meaning={meaningShown ? 'shown' : 'hidden'}
            className={cx(
              'mt-3 w-full rounded-xl px-3 py-3 text-lg font-extrabold leading-relaxed',
              meaningShown ? 'bg-amber-50 text-ink' : 'bg-ink text-transparent select-none',
            )}
          >
            <MeaningText>{meaningOf(item, engine)}</MeaningText>
          </button>
          <Button
            full
            size="lg"
            variant="hint"
            className="mt-4"
            disabled={!meaningShown}
            onClick={onComplete}
            data-card-confirm-done
          >
            確認
          </Button>
        </div>
      )}
    </div>
  )
}

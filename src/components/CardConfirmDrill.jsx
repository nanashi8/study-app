import { useEffect, useMemo, useRef, useState } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import { currentContentSettings, useContentSettings } from '../store/useStore.js'
import {
  CONFIRM_KEYBOARD_ROWS,
  confirmDrillMeaning,
  confirmDrillPuzzle,
  confirmExtraKeys,
  confirmKeyFor,
  confirmKeyShade,
  confirmKeyState,
  confirmRoundComplete,
  confirmRoundShowsModel,
} from '../lib/confirmDrill.js'
import { confirmAdvanceDelay, normalizeConfirmRounds } from '../lib/confirmRounds.js'
import { phraseSpeechText } from '../lib/phrase-speech.js'
import { dismissSpeechPlayer, speechPlayerOwner } from '../lib/speech-player.js'
import { MeaningText } from './MeaningText.jsx'
import { PronunciationNote } from './PronunciationNote.jsx'
import { SpeakButton } from './SpeakButton.jsx'
import { Lightbulb } from './Icons.jsx'
import { Button, cx } from './ui.jsx'

// その回を終えて（並べ終え、意味を見て）から次の回へ移る移り方は、画面下部の枠の「確認」で選ぶ（設定 confirmAdvance：
// すぐ＝0.6秒・1.5秒・3秒・次へを押す、2026-12-20）。並べた枠と意味を目で確かめられるように、すぐでも少し置く。

const headingOf = (item, engine) => (engine === 'phrase' ? item.phrase : item.word)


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

// 発音ボタン（2026-12-30 の依頼、熟語・構文は同じ日の2つ目の依頼）。見本のない回でもつづりが見えないように、下部の
// 再生パネルの見出しと読み上げ名は「この単語」「この熟語」などにする。使い方で発音が変わる語は音声がないので、
// SpeakButton は何も出さない（注釈を出す）。熟語・構文は暗記カードと同じ文を読む（構文は完成した例文）。
function DrillSpeakButton({ item, engine, hiddenName }) {
  const phrase = engine === 'phrase'
  const text = phrase ? phraseSpeechText(item) : item.word
  const style = phrase ? (item.kind === 'syntax' ? 'sentence' : 'phrase') : 'auto'
  return (
    <SpeakButton
      text={text}
      name={hiddenName}
      phrases={[{ label: hiddenName, segments: [{ text, style }] }]}
      title="確認の書き取り"
    />
  )
}

// 意味の黒塗り。押すと見える。
function MeaningBlackout({ meaning, shown, onShow }) {
  return (
    <button
      type="button"
      onClick={onShow}
      aria-pressed={shown}
      aria-label={shown ? '意味' : '黒塗りの意味。押すと見える'}
      data-card-confirm-meaning={shown ? 'shown' : 'hidden'}
      className={cx(
        'w-full rounded-xl px-3 py-3 text-lg font-extrabold leading-relaxed',
        shown ? 'bg-amber-50 text-ink' : 'bg-ink text-transparent select-none',
      )}
    >
      <MeaningText>{meaning}</MeaningText>
    </button>
  )
}

/**
 * 「確認」の練習。スペルを決めた回数だけ、キーボードの配列（a〜z の26字）のキーで1文字ずつ入れる（1回目だけ見本あり）。並べる画面には意味の黒塗りを一緒に出し、
 * 回ごとに黒塗りへ戻す。並べ終えて黒塗りを押して意味を確かめたら次の回へ。最後の回のあとは語と意味を見せて
 * 「まだ」「覚えた」を選ぶ。hiddenName は、つづりを伏せて発音ボタンと再生パネルに出す名前。onComplete(覚えたなら true) で画面が記録し、onCancel では何も記録せずカードへ戻る。
 */
export function CardConfirmDrill({ item, engine, hiddenName = 'この単語', onComplete, onCancel }) {
  // 練習の途中で下部の枠の回数を変えても、始めたときの回数で数える。
  const [rounds] = useState(() => normalizeConfirmRounds(currentContentSettings().confirmRounds))
  const puzzle = useMemo(() => confirmDrillPuzzle(item, engine), [item, engine])
  const [round, setRound] = useSessionState('confirm.round', 0)
  const [placed, setPlaced] = useSessionState('confirm.placed', 0)
  const [shake, setShake] = useState(null)
  const [meaningShown, setMeaningShown] = useSessionState('confirm.meaningShown', false)
  const [step, setStep] = useSessionState('confirm.step', 'spell')
  // 「次へを押す」のとき、その回を終えて「次へ」を待っている。
  const [waitingNext, setWaitingNext] = useSessionState('confirm.waitingNext', false)
  // 移り方は練習の途中で下部の枠から変えても、次に回を終えたときから効く。
  const advanceDelay = confirmAdvanceDelay(useContentSettings().confirmAdvance)
  const timer = useRef(null)

  useEffect(() => {
    // 次の回へ移る間に読み込み直しになっていたら、そこから移り直す。
    if (step === 'spell' && !waitingNext && puzzle) finishRoundIf({ spelled: placed >= puzzle.answer.length, meaningShown })
    return () => clearTimeout(timer.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // 発音ボタンで鳴らしたまま練習を終えたら、音を止めて再生パネルを空ける（暗記カードが自分の読み上げ列を入れ直す）。
  useEffect(() => () => {
    if (speechPlayerOwner() === null) dismissSpeechPlayer()
  }, [])

  const extraKeys = useMemo(() => confirmExtraKeys(puzzle), [puzzle])

  if (!puzzle) return null
  const heading = headingOf(item, engine)
  const roundDone = placed >= puzzle.answer.length
  const meaning = confirmDrillMeaning(item)

  const advance = () => {
    clearTimeout(timer.current)
    setWaitingNext(false)
    if (round + 1 >= rounds) {
      setStep('choose')
      return
    }
    setRound(round + 1)
    setPlaced(0)
    setShake(null)
    setMeaningShown(false)
  }

  // 並べ終えたかと意味を見たかの両方がそろったら、選んだ移り方で次の回（最後なら「まだ」「覚えた」）へ。
  function finishRoundIf(state) {
    if (!confirmRoundComplete(state)) return
    clearTimeout(timer.current)
    if (advanceDelay === null) {
      setWaitingNext(true)
      return
    }
    timer.current = setTimeout(advance, advanceDelay)
  }

  const place = () => {
    const next = placed + 1
    setPlaced(next)
    finishRoundIf({ spelled: next >= puzzle.answer.length, meaningShown })
  }

  const showMeaning = () => {
    if (meaningShown) return
    setMeaningShown(true)
    finishRoundIf({ spelled: roundDone, meaningShown: true })
  }

  // キーを押す。次の枠の文字のキーなら入れ、違うキーは揺れて置けない。キーは何度でも押せる。
  const press = (key) => {
    if (roundDone) return
    if (key !== confirmKeyFor(puzzle.answer[placed])) {
      setShake({ key, at: Date.now() })
      return
    }
    place()
  }

  // ヒントは次の枠へ正しい1文字を入れる。練習なので記録には関わらない。
  const hint = () => {
    if (roundDone) return
    place()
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
            {/* 発音ボタンは語（見本のない回は案内の文）の横に置き、キーボードとヒントを下へ押し出さない。 */}
            <div className="mt-2 flex w-full items-center justify-center gap-3">
              {confirmRoundShowsModel(round) ? (
                <div className="min-w-0" data-card-confirm-model>
                  <p className="text-[11px] font-extrabold text-ink/45">見本</p>
                  <p lang="en" className="break-words font-display text-2xl font-extrabold leading-snug text-ink">{heading}</p>
                </div>
              ) : (
                <p className="min-w-0 text-sm font-extrabold text-ink/55">見本なしで思い出して並べよう</p>
              )}
              <DrillSpeakButton item={item} engine={engine} hiddenName={hiddenName} />
            </div>
            {engine === 'word' && <PronunciationNote word={item} compact className="mt-1" />}
            <div className="mt-4 w-full">
              <DrillSlots puzzle={puzzle} placed={placed} />
            </div>
            <p className="mt-4 text-xs font-extrabold text-ink/55">
              {roundDone && !meaningShown ? '意味を思い出してから、黒塗りを押して確かめよう' : '意味を思い出しながら並べよう'}
            </p>
            <div className="mt-1 w-full">
              <MeaningBlackout meaning={meaning} shown={meaningShown} onShow={showMeaning} />
            </div>
            {waitingNext && (
              <Button full size="lg" className="mt-4" onClick={advance} data-card-confirm-next>
                {round + 1 >= rounds ? '次へ（まだ・覚えたを選ぶ）' : `次へ（${round + 2}回目）`}
              </Button>
            )}
          </div>
          <div className="mx-auto mt-4 w-full max-w-xl">
            <div className="flex flex-col gap-1.5" data-card-confirm-keyboard>
              {[...CONFIRM_KEYBOARD_ROWS, ...(extraKeys.length ? [extraKeys] : [])].map((row, rowIndex) => (
                <div key={rowIndex} className="flex justify-center gap-1" data-confirm-key-row={rowIndex}>
                  {row.map((key) => {
                    const shaking = shake?.key === key
                    const state = confirmKeyState(puzzle, placed, key)
                    const shade = confirmKeyShade(puzzle, placed, key)
                    return (
                      <button
                        key={`${key}-${shaking ? shake.at : 0}`}
                        type="button"
                        disabled={state !== 'open'}
                        onClick={() => press(key)}
                        onAnimationEnd={() => setShake((current) => (current?.key === key ? null : current))}
                        data-confirm-key={key}
                        data-confirm-key-state={state}
                        data-confirm-key-shade={shade}
                        className={cx(
                          'grid h-11 w-[calc((100%-2.25rem)/10)] max-w-11 place-items-center rounded-lg border-2 font-display text-xl font-extrabold transition-all',
                          state === 'open' && 'text-ink shadow-sm active:scale-95',
                          // 何回か使うキーは濃く（残り1＝白・2＝薄い紫・3以上＝濃い紫）。
                          shade === 1 && 'border-brand-100 bg-white active:bg-brand-50',
                          shade === 2 && 'border-brand-300 bg-brand-100 active:bg-brand-200',
                          shade === 3 && 'border-brand-500 bg-brand-300 active:bg-brand-400',
                          // 押して使い切ったキーは薄灰色。
                          state === 'used' && 'border-slate-200 bg-slate-200 text-ink/35',
                          // 語に使わないキーは押せず、薄く見せる。
                          state === 'unused' && 'border-transparent bg-transparent text-ink/20',
                          shaking && 'animate-shake border-rose-400 bg-wrong-soft text-rose-700',
                        )}
                      >
                        {key}
                      </button>
                    )
                  })}
                </div>
              ))}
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
          <p className="text-xs font-extrabold text-ink/55">{rounds}回の書き取りが終わりました</p>
          <div className="mt-2 flex w-full items-center justify-center gap-3">
            <p lang="en" className="min-w-0 break-words font-display text-2xl font-extrabold leading-snug text-ink">{heading}</p>
            <DrillSpeakButton item={item} engine={engine} hiddenName={hiddenName} />
          </div>
          {engine === 'word' && <PronunciationNote word={item} className="mt-3 w-full" />}
          <div className="mt-3 w-full rounded-xl bg-amber-50 px-3 py-3 text-lg font-extrabold leading-relaxed text-ink" data-card-confirm-final-meaning>
            <MeaningText>{meaning}</MeaningText>
          </div>
          <div className="mt-4 grid w-full grid-cols-2 gap-2" data-card-confirm-choice>
            <Button variant="danger" size="lg" onClick={() => onComplete(false)} data-card-confirm-answer="forgot">まだ🤔</Button>
            <Button variant="success" size="lg" onClick={() => onComplete(true)} data-card-confirm-answer="remembered">覚えた👍</Button>
          </div>
        </div>
      )}
    </div>
  )
}

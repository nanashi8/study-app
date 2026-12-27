import { useState } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import {
  buildWritingTokenText,
  isWritingTokenOrderCorrect,
  shuffledWritingTokens,
  writingBestTargetText,
  writingWordTokens,
  writingTokenPositionResults,
} from '../lib/writing.js'
import { Check, Close } from './Icons.jsx'
import { cx } from './ui.jsx'
import { playAnswerSound } from '../lib/soundEffects.js'

// 前後を表示する形（frame）では、保存された文から前後を外して、並べた部分だけを取り出す。
const arrangedPart = (text, frame) => {
  if (!frame || !text) return text
  let middle = text
  if (frame.before && middle.startsWith(`${frame.before} `)) middle = middle.slice(frame.before.length + 1)
  if (frame.after && middle.endsWith(frame.after)) middle = middle.slice(0, -frame.after.length)
  return middle.trim()
}

const withFrame = (text, frame) => (frame
  ? [frame.before, text, frame.after].filter(Boolean).join(' ').replace(/\s+([.?!])/g, '$1')
  : text)

// 使わない語（入試の「1語不要」）は、並べる語のあとに足してから混ぜる。
const shuffledBank = (targetText, seed, extraWords) => {
  if (!extraWords.length) return shuffledWritingTokens(targetText, seed)
  const targetCount = writingWordTokens(targetText).length
  return shuffledWritingTokens(`${targetText} ${extraWords.join(' ')}`, seed).map((token) => (
    token.originalIndex >= targetCount
      ? { ...token, id: `extra-${token.originalIndex}`, extra: true }
      : token
  ))
}

const initialWordOrderState = (targetText, seed, initialText, extraWords = []) => {
  const targetTokens = writingWordTokens(targetText)
  if (!initialText) {
    return {
      wordBank: shuffledBank(targetText, seed, extraWords),
      answerTokens: [],
    }
  }

  const bank = shuffledBank(targetText, seed, extraWords)
  // 使わない語を置いたまま前へ戻ってきたときも、置いたとおりに見せる。
  const remaining = [...targetTokens, ...bank.filter((token) => token.extra)]
  const answerTokens = writingWordTokens(initialText).flatMap(({ word }) => {
    const matchIndex = remaining.findIndex((token) => token.word === word)
    if (matchIndex < 0) return []
    return remaining.splice(matchIndex, 1)
  })
  const remainingIds = new Set(remaining.map((token) => token.id))
  return {
    wordBank: bank.filter((token) => remainingIds.has(token.id)),
    answerTokens,
  }
}

// 同じカードの組か。読み込み直しのあとに文が直されていたら、前の並びは使わない。
const cardKey = ({ wordBank, answerTokens }) => [...wordBank, ...answerTokens].map(({ id, word }) => `${id}=${word}`).sort().join('\n')

// 英作文と長文・文法の並び替えで共用する、単語カード式の語順入力。
// 置いた語をもう一度押すと戻せるため、ドラッグ操作が難しい端末でも完結する。
// liveFeedback を立てると、テーマ別英作文と同じく置いた瞬間に正誤が出る。
// 最後まで並べてから全部やり直すのではなく、間違えた1語をその場で直せる。
// alternatives は同じカードで作れる別の正しい語順。どれに並べても正解にする（2026-12-08）。
// frame（{ before, after }）を渡すと、入試の整序と同じく文の前後を表示し、targetText だけを並べる。
// extraWords を渡すと、入試の「1語不要」と同じく使わない語をカードにまぜる。正しい語を全部正しく並べれば
// 使わない語が残っていても完成で、使わない語を置くとその位置は赤になる。
// onChange に渡す文は、前後をつけた文全体にする（画面は答えの文全体と比べる）。
export function WordOrderExercise({
  targetText,
  alternatives = [],
  frame = null,
  seed = targetText,
  initialText = '',
  extraWords = [],
  checked = false,
  disabled = false,
  liveFeedback = false,
  onChange,
  className = '',
}) {
  const [initialState] = useState(() => initialWordOrderState(targetText, seed, arrangedPart(initialText, frame), extraWords))
  const targetCount = writingWordTokens(targetText).length
  const [cards, setCards] = useSessionState(`wordOrder:${seed}`, initialState)
  const { wordBank, answerTokens } = cardKey(cards) === cardKey(initialState) ? cards : initialState
  const showResults = checked || liveFeedback
  const positionResults = showResults
    ? writingTokenPositionResults(answerTokens, targetText, alternatives)
    : []
  const hasIncorrectPosition = positionResults.some((correct) => !correct)
  // 答え合わせのあとは、置いた並びに近い正しい語順を見せ、ほかの正しい語順も並べる。
  const shownTarget = writingBestTargetText(answerTokens, targetText, alternatives)
  const otherTargets = [targetText, ...alternatives].filter((text) => text !== shownTarget)
  // 答え合わせのあとは正誤カードと模範解答が出るため、途中の知らせは重ねない。
  // 正しく並べ終えた知らせも出さない。使う画面がその場で解説を開く。
  const liveTone = liveFeedback && !checked && answerTokens.length > 0
    ? (hasIncorrectPosition ? 'wrong' : 'right')
    : null

  const report = (tokens, bank) => {
    const text = withFrame(buildWritingTokenText(tokens), frame)
    const rest = bank.filter((token) => !token.extra).length
    onChange?.(text, {
      complete: rest === 0 && tokens.length === targetCount,
      // 並べる数だけ置いた（使わない語がまじっていても、答え合わせはできる）。
      filled: tokens.length === targetCount,
      correct: tokens.length === targetCount && isWritingTokenOrderCorrect(tokens, targetText, alternatives),
      wrongPosition: writingTokenPositionResults(tokens, targetText, alternatives).some(
        (correct) => !correct,
      ),
      tokenCount: tokens.length,
    })
  }

  const placeWord = (token) => {
    if (checked || disabled) return
    const nextBank = wordBank.filter((item) => item.id !== token.id)
    const nextAnswer = [...answerTokens, token]
    setCards({ wordBank: nextBank, answerTokens: nextAnswer })
    report(nextAnswer, nextBank)
    // 置いた瞬間に正誤を出すときは、置いた1語が赤なら不正解の音、正しく並べ終えたら正解の音を鳴らす。
    if (liveFeedback) {
      if (writingTokenPositionResults(nextAnswer, targetText, alternatives).at(-1) === false) playAnswerSound(false)
      else if (nextAnswer.length === targetCount && isWritingTokenOrderCorrect(nextAnswer, targetText, alternatives)) playAnswerSound(true)
    }
  }

  const returnWord = (token) => {
    if (checked || disabled) return
    const nextAnswer = answerTokens.filter((item) => item.id !== token.id)
    const nextBank = [...wordBank, token]
    setCards({ wordBank: nextBank, answerTokens: nextAnswer })
    report(nextAnswer, nextBank)
  }

  return (
    <div className={className} data-word-order-exercise>
      <div
        className={cx(
          'min-h-16 rounded-2xl border-2 p-2.5 transition-colors',
          liveTone === 'wrong' && 'border-rose-300 bg-rose-50',
          liveTone === 'right' && 'border-emerald-300 bg-emerald-50/60',
          !liveTone && 'border-dashed border-brand-200 bg-brand-50/55',
        )}
        data-word-order-answer
        aria-label="並べた語句"
      >
        {frame?.before && (
          <span lang="en" className="mr-1 inline-block py-2 font-display text-english font-extrabold text-ink/70" data-word-order-before>
            {frame.before}
          </span>
        )}
        {answerTokens.length === 0 ? (
          <p className={cx('px-2 py-3 text-center text-xs font-extrabold text-ink/35', frame && 'inline-block')}>
            {frame ? 'ここに下の単語を順に置こう' : '下の単語を、英文の先頭から順に押してください'}
          </p>
        ) : (
          <div className={cx('flex flex-wrap gap-2', frame && 'inline-flex align-middle')}>
            {answerTokens.map((token, index) => (
              <button
                key={token.id}
                type="button"
                disabled={checked || disabled}
                onClick={() => returnWord(token)}
                className={cx(
                  'inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3 py-2 font-display text-english font-extrabold shadow-sm transition-transform active:scale-95',
                  !showResults && 'border-brand-300 bg-white text-brand-800',
                  showResults && positionResults[index]
                    && 'border-emerald-400 bg-emerald-50 text-emerald-800',
                  showResults && !positionResults[index]
                    && 'border-rose-400 bg-rose-50 text-rose-800',
                )}
                aria-label={`${index + 1}番目の語 ${token.word}${
                  showResults
                    ? positionResults[index]
                      ? '。正しい位置です'
                      : '。この位置ではありません'
                    : ''
                }${checked || disabled ? '' : '。押すと戻せます'}`}
              >
                {token.word}
                {liveFeedback && (positionResults[index] ? (
                  <Check size={14} className="text-emerald-600" aria-hidden="true" />
                ) : (
                  <Close size={14} className="text-rose-500" aria-hidden="true" />
                ))}
              </button>
            ))}
          </div>
        )}
        {frame?.after && (
          <span lang="en" className="ml-1 inline-block py-2 font-display text-english font-extrabold text-ink/70" data-word-order-after>
            {frame.after}
          </span>
        )}
      </div>

      {liveFeedback && !checked && (
        <>
          <p className="sr-only" aria-live="polite">
            {answerTokens.length > 0 &&
              `${answerTokens.length}番目の${answerTokens.at(-1).word}は、${
                positionResults.at(-1)
                  ? '正しい位置です'
                  : 'この位置ではありません'
              }`}
          </p>
          {hasIncorrectPosition && (
            <div
              role="alert"
              className="mt-2 flex items-center gap-2 rounded-2xl bg-rose-100 px-3 py-2.5 text-xs font-extrabold text-rose-700"
            >
              <Close size={16} />
              赤いカードはその位置ではありません。押して戻そう。
            </div>
          )}
        </>
      )}

      <div
        className="mt-2 flex min-h-14 flex-wrap gap-2 rounded-2xl bg-white p-2.5 ring-1 ring-brand-100"
        data-word-order-bank
        aria-label="並べる単語"
      >
        {wordBank.length ? wordBank.map((token) => (
          <button
            key={token.id}
            type="button"
            disabled={checked || disabled}
            onClick={() => placeWord(token)}
            className="min-h-11 rounded-xl border border-brand-200 bg-white px-3 py-2 font-display text-english font-extrabold text-ink shadow-sm transition-transform active:scale-95 disabled:opacity-45"
            aria-label={`${token.word} を次に置く`}
          >
            {token.word}
          </button>
        )) : (
          <p className="w-full py-2 text-center text-xs font-extrabold text-ink/35">
            すべての語を置きました
          </p>
        )}
      </div>

      {checked && (
        <div className="mt-2 rounded-xl bg-emerald-50 px-3 py-2.5" data-word-order-correct-answer>
          <p className="text-[10px] font-extrabold text-emerald-700">正しい語順</p>
          <p lang="en" className="mt-0.5 text-english font-extrabold leading-relaxed text-emerald-950">
            {withFrame(shownTarget, frame)}
          </p>
          {otherTargets.length > 0 && (
            <div className="mt-1.5" data-word-order-other-answers>
              <p className="text-[10px] font-extrabold text-emerald-700">この語順でも正解</p>
              {otherTargets.map((text) => (
                <p key={text} lang="en" className="mt-0.5 text-english font-bold leading-relaxed text-emerald-900">
                  {withFrame(text, frame)}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

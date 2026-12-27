import { useEffect, useMemo, useRef, useState } from 'react'
import { useSessionMemo, useSessionState } from '../lib/useSessionResume.js'
import { sentenceParts } from '../lib/wordSentences.js'
import { getWord } from '../data/vocab.js'
import { Button, cx } from './ui.jsx'
import { UnknownChoiceButton } from './UnknownChoiceButton.jsx'
import { TapWords } from './TapWords.jsx'
import { tokenize } from '../lib/text.js'
import { playAnswerSound, playResultSound } from '../lib/soundEffects.js'

// 英単語の暗記・意味・スペルに10問ごとに差し込む「10語を含む文章」の問題（2026-12-14 の5語の英文を、
// 2026-12-15 の依頼で10語の文章に、2026-12-22 の依頼で全級を前後から意味を推測できる文章にした）。
//   study    … 10語（文章の語でも下の一覧の語でも）を押すと、文章の語の下と一覧の行に文章の中での意味が出る。10語とも開くと和訳。語ごとに覚えた／まだ。
//                下線のない語も、長文の②語句の段と同じ部品で、押すと語の下に文の中での意味が出る（もう一度押すと閉じる）。
//                一覧と記録は下線の10語だけ（requests/2026-12-22-passage-word-tap.json）。
//   meaning  … 10語の下の空所に、10枚の意味のタイル（その文章の10語の文中の意味）を入れる。
//   spelling … 空所10の文章と和訳を見て、10枚の英単語のタイル（文章の形のまま）を空所に入れる。
// 同じ文中の意味・同じつづりのタイルが2枚あるときは、どちらを入れても正解にする（見た目で区別できないため）。
// 意味・スペルは、語（空所）を押してからタイルを入れる。押さなければ左から順。
// まちがえたタイルは揺れて、その語は不正解（wrong）。わからないを押すと、答えている語だけ答えを開いて unknown（最後の1語でも同じ）。
// 全部決まったら onComplete([{ wordId, result }])、「次へ」で onContinue。

const shuffled = (list) => {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

const RESULT_LABEL = {
  correct: '正解',
  wrong: 'まちがえた',
  unknown: 'わからない',
  remembered: '覚えた',
  forgot: 'まだ',
}

export function WordSentenceQuestion({ sentence, mode, onComplete, onContinue }) {
  const parts = useMemo(() => sentenceParts(sentence), [sentence])
  const order = useSessionMemo('sentence.order', () => shuffled(sentence.targets.map((_, index) => index)), sentence.id)
  const [opened, setOpened] = useSessionState('sentence.opened', {})
  const [marks, setMarks] = useSessionState('sentence.marks', {})
  const [filled, setFilled] = useSessionState('sentence.filled', {})
  const [results, setResults] = useSessionState('sentence.results', {})
  const [selected, setSelected] = useSessionState('sentence.selected', null)
  const [shake, setShake] = useState(null)
  const [done, setDone] = useSessionState('sentence.done', false)

  // 下線のない語の意味の表は大きいので、暗記の画面が開いてから読む。押した語は表が届いたときに意味が出る。
  const [glosses, setGlosses] = useState(null)
  const [openedWords, setOpenedWords] = useSessionState('sentence.openedWords', [])
  useEffect(() => {
    if (mode !== 'study') return undefined
    let alive = true
    import('../lib/wordSentenceGlosses.js').then((module) => { if (alive) setGlosses(() => module.wordSentenceGloss) }, () => {})
    return () => { alive = false }
  }, [mode])
  // 部分ごとの、下線のない語の始まりの番号（意味の表の語番号と同じ数え方）。
  const wordStarts = useMemo(() => {
    let count = 0
    return parts.map((part) => {
      const start = count
      if (part.text !== undefined) count += tokenize(part.text).filter((token) => token.word).length
      return start
    })
  }, [parts])
  const openedGlosses = useMemo(() => {
    if (!glosses) return []
    const entries = new Map()
    for (const index of openedWords) {
      const entry = glosses(sentence, index)
      if (entry) entries.set(entry.indices[0], entry)
    }
    return [...entries.values()]
  }, [glosses, openedWords, sentence])
  const toggleWord = (index) => setOpenedWords((before) => {
    const group = glosses?.(sentence, index)?.indices ?? [index]
    return before.some((item) => group.includes(item))
      ? before.filter((item) => !group.includes(item))
      : [...before, index]
  })

  const targets = sentence.targets
  const open = (index) => filled[index] === undefined
  // 答える先：押した語（まだ空いていれば）、なければ左から最初の空き。
  const current = selected !== null && open(selected)
    ? selected
    : targets.findIndex((_, index) => open(index))

  // 文章は50〜140語あるので、答えている間は文章と和訳を高さを決めた枠に入れ、答える先の語が見える位置へ動かす
  // （タイルと文章がいっしょに見えるように。2026-12-22）。
  const long = mode !== 'study' && !done
  const box = useRef(null)
  useEffect(() => {
    const frame = box.current
    const spot = long ? frame?.querySelector('[aria-current="true"]') : null
    if (!spot) return
    const top = spot.getBoundingClientRect().top - frame.getBoundingClientRect().top + frame.scrollTop
    frame.scrollTop = top - (frame.clientHeight - spot.offsetHeight) / 2
  }, [long, current])

  const complete = (finalResults) => {
    setDone(true)
    onComplete?.(targets.map((target, index) => ({ wordId: target.wordId, result: finalResults[index] })))
  }

  // タイルの見た目（意味のテストは文中の意味、スペルは形）。同じ見た目のタイルは入れかえても正解。
  const tileFace = (index) => (mode === 'meaning' ? targets[index].gloss : targets[index].form.toLowerCase())

  const place = (tile) => {
    if (done || current < 0 || Object.values(filled).includes(tile)) return
    if (tile !== current && tileFace(tile) !== tileFace(current)) {
      playAnswerSound(false)
      setResults((before) => ({ ...before, [current]: 'wrong' }))
      setShake({ tile, at: Date.now() })
      return
    }
    playAnswerSound(true)
    const nextFilled = { ...filled, [current]: tile }
    const nextResults = { ...results, [current]: results[current] ?? 'correct' }
    setFilled(nextFilled)
    setResults(nextResults)
    setSelected(null)
    setShake(null)
    if (Object.keys(nextFilled).length === targets.length) complete(nextResults)
  }

  // わからない：答えている語（押した語、なければ左から最初の空き）だけ答えを開いて unknown にする。
  // 残りの語は続けて答える。最後の1語でも、タイルを入れずに押せば unknown（1枚残りで正解にしない）。
  // 先にまちがえていた語は wrong のまま。
  const giveUp = () => {
    if (done || current < 0) return
    playResultSound('unknown')
    // 同じ見た目のタイルを先に入れかえて使っていたら、残っている同じ見た目のタイルで埋める。
    const usedTiles = Object.values(filled)
    const ownTile = usedTiles.includes(current)
      ? targets.findIndex((_, index) => !usedTiles.includes(index) && tileFace(index) === tileFace(current))
      : current
    const nextFilled = { ...filled, [current]: ownTile }
    const nextResults = { ...results, [current]: results[current] ?? 'unknown' }
    setFilled(nextFilled)
    setResults(nextResults)
    setSelected(null)
    setShake(null)
    if (Object.keys(nextFilled).length === targets.length) complete(nextResults)
  }

  const choose = (index) => {
    if (done || !open(index)) return
    setSelected(index)
    setShake(null)
  }

  // 暗記：文章の語と下の一覧の語のどちらを押しても、同じ語の意味を文章の語の下と一覧の行の両方で開く・閉じる
  // （2026-12-20、一覧の語は押せなかった。requests/2026-12-20-word-sentence-list-tap-gloss.json）。
  const toggleOpened = (index) => setOpened((before) => ({ ...before, [index]: !before[index] }))

  const allOpened = targets.every((_, index) => opened[index])
  const allMarked = targets.every((_, index) => marks[index])
  const unmarkedCount = targets.filter((_, index) => !marks[index]).length

  // まとめて付ける：まだ印のない語だけに付ける（先に1語ずつ付けた印は変えない）。
  const markRest = (value) => {
    if (done || unmarkedCount === 0) return
    playResultSound(value)
    setMarks((before) => Object.fromEntries(targets.map((_, index) => [index, before[index] ?? value])))
  }

  const finishStudy = () => {
    if (!allMarked || done) return
    complete(Object.fromEntries(targets.map((_, index) => [index, marks[index]])))
    onContinue?.()
  }

  const tileText = (index) => {
    const target = targets[index]
    if (mode === 'meaning') return target.gloss
    // 文頭の大文字は小文字にして、どれが先頭の語か分からないようにする（I・固有名詞はそのまま）。
    const word = target.form
    const head = getWord(target.wordId)?.word ?? ''
    if (sentence.en.startsWith(word) && !/^[A-Z]/.test(head)) return word[0].toLowerCase() + word.slice(1)
    return word
  }

  const lead = mode === 'study'
    ? '語を押すと、この文章の中での意味が出ます。覚えたかを付けるのは、下の一覧の10語です。'
    : mode === 'meaning'
      ? '10語の下の空所に、この文章の中での意味を入れます。先に語を押すと、その語から答えられます。'
      : '和訳を見て、空所に入る英単語を選びます。先に空所を押すと、その空所から答えられます。'

  return (
    <div className="mx-auto w-full max-w-xl" data-word-sentence={mode} data-word-sentence-id={sentence.id}>
      <p className="text-xs font-extrabold text-brand-700">{'文章で確かめる'}</p>
      <p className="mt-1 text-sm font-bold text-ink/60">{lead}</p>

      <div ref={box} tabIndex={long ? 0 : undefined} className={cx('mt-3 rounded-2xl bg-white px-4 py-3 text-lg font-bold leading-[2.6] text-ink shadow-card', long && 'relative max-h-[30vh] overflow-y-auto')} data-word-sentence-text>
        {parts.map((part, partIndex) => {
          if (part.target === undefined) {
            if (mode !== 'study') return <span key={partIndex}>{part.text}</span>
            return (
              <TapWords
                key={partIndex}
                text={part.text}
                wordStart={wordStarts[partIndex]}
                onWord={(_, index) => toggleWord(index)}
                glossFor={openedGlosses}
              />
            )
          }
          const index = part.target
          const target = targets[index]
          const result = results[index]
          if (mode === 'study') {
            return (
              <button
                key={partIndex}
                type="button"
                onClick={() => toggleOpened(index)}
                className="mx-0.5 inline-flex flex-col items-center align-baseline leading-tight"
                aria-expanded={Boolean(opened[index])}
                data-sentence-target={index}
              >
                <span className={cx(
                  'rounded px-0.5 border-b-[3px]',
                  opened[index] ? 'border-brand-500 bg-brand-50' : 'border-brand-200',
                )}>{target.form}</span>
                <span className="min-h-4 text-xs font-extrabold text-brand-700">{opened[index] ? target.gloss : ''}</span>
              </button>
            )
          }
          const isCurrent = !done && index === current
          const placed = filled[index] !== undefined
          const blankClass = cx(
            'inline-flex items-center justify-center rounded-lg border-2 px-2 align-middle leading-none',
            placed && result === 'correct' && 'border-emerald-400 bg-correct-soft text-emerald-800',
            placed && result !== 'correct' && 'border-rose-400 bg-wrong-soft text-rose-800',
            !placed && isCurrent && 'border-brand-500 bg-brand-50 text-brand-700',
            !placed && !isCurrent && 'border-dashed border-brand-200 text-ink/40',
          )
          if (mode === 'meaning') {
            return (
              <button
                key={partIndex}
                type="button"
                onClick={() => choose(index)}
                className="mx-0.5 inline-flex flex-col items-center align-top leading-tight"
                data-sentence-target={index}
                aria-current={isCurrent ? 'true' : undefined}
              >
                <span className={cx('rounded px-0.5 border-b-[3px]', isCurrent ? 'border-amber-400 bg-amber-50' : 'border-brand-200')}>{target.form}</span>
                <span className={cx(blankClass, 'mt-1 h-7 min-w-14 text-xs')} data-sentence-blank={index}>
                  {placed ? target.gloss : index + 1}
                </span>
              </button>
            )
          }
          return (
            <button
              key={partIndex}
              type="button"
              onClick={() => choose(index)}
              className={cx(blankClass, 'mx-0.5 h-9 min-w-16 text-english')}
              data-sentence-target={index}
              data-sentence-blank={index}
              aria-current={isCurrent ? 'true' : undefined}
            >
              {placed ? target.form : index + 1}
            </button>
          )
        })}
      </div>

      {(mode === 'spelling' || (mode === 'study' && allOpened) || done) && (
        <div tabIndex={long ? 0 : undefined} className={cx('mt-3 rounded-2xl bg-white px-4 py-3 shadow-card', long && 'max-h-[16vh] overflow-y-auto')} data-word-sentence-ja>
          <p className="text-xs font-bold text-ink/45">{'和訳'}</p>
          <p className="mt-0.5 font-bold text-ink">{sentence.ja}</p>
        </div>
      )}
      {mode === 'study' && !allOpened && (
        <p className="mt-3 text-center text-xs font-bold text-ink/45">{'10語の意味を全部開くと、和訳が出ます。'}</p>
      )}

      {mode === 'study' && (
        <div className="mt-3 divide-y divide-brand-50 rounded-2xl bg-white px-4 shadow-card">
          {targets.map((target, index) => (
            <div key={target.wordId} className="flex items-center gap-2 py-2.5" data-sentence-mark-row={target.wordId}>
              <button
                type="button"
                onClick={() => toggleOpened(index)}
                className="min-w-0 flex-1 text-left"
                aria-expanded={Boolean(opened[index])}
                data-sentence-list-target={index}
              >
                <p className="font-display text-base font-extrabold text-ink">{target.form}</p>
                <p className={cx('text-xs font-bold', opened[index] ? 'text-brand-700' : 'text-ink/50')}>{opened[index] ? target.gloss : '押すと意味'}</p>
              </button>
              {['forgot', 'remembered'].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    if (marks[index] !== value) playResultSound(value)
                    setMarks((before) => ({ ...before, [index]: value }))
                  }}
                  aria-pressed={marks[index] === value}
                  className={cx(
                    'rounded-full border px-3 py-1.5 text-xs font-extrabold',
                    marks[index] === value && value === 'remembered' && 'border-emerald-400 bg-correct-soft text-emerald-800',
                    marks[index] === value && value === 'forgot' && 'border-rose-400 bg-wrong-soft text-rose-800',
                    marks[index] !== value && 'border-brand-100 bg-white text-ink/55',
                  )}
                  data-sentence-mark={value}
                >
                  {RESULT_LABEL[value]}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {mode !== 'study' && !done && current >= 0 && (
        <>
          <p className="mt-4 text-sm font-extrabold text-ink">
            {mode === 'meaning' ? `${targets[current].form} の意味は？` : `空所 ${current + 1} に入る語は？`}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2" data-sentence-tiles>
            {order.map((tile) => {
              const used = Object.values(filled).includes(tile)
              return (
                <button
                  key={`${shake?.tile === tile ? shake.at : 0}-${tile}`}
                  type="button"
                  disabled={used}
                  onClick={() => place(tile)}
                  className={cx(
                    'min-h-11 rounded-xl border-2 border-brand-100 bg-white px-3.5 py-1.5 font-bold text-ink active:scale-[0.97]',
                    mode === 'spelling' && 'font-display text-base',
                    used && 'invisible',
                    shake?.tile === tile && 'animate-shake border-rose-400 bg-wrong-soft',
                  )}
                  data-sentence-tile={tile}
                >
                  {tileText(tile)}
                </button>
              )
            })}
          </div>
          <UnknownChoiceButton onClick={giveUp} label="わからない（この語の答えを見る）" className="mt-3" />
        </>
      )}

      {mode !== 'study' && done && (
        <div className="mt-3 rounded-2xl bg-white px-4 py-3 shadow-card" data-sentence-result>
          <p className="font-display text-base font-extrabold text-ink">
            {`${targets.filter((_, index) => results[index] === 'correct').length} / ${targets.length} 語 正解`}
          </p>
          <ul className="mt-1 divide-y divide-brand-50">
            {targets.map((target, index) => (
              <li key={target.wordId} className="flex items-center justify-between gap-2 py-1.5 text-sm font-bold">
                <span><span className="font-display text-ink">{target.form}</span>{'　'}<span className="text-ink/60">{target.gloss}</span></span>
                <span className={cx(
                  'shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold',
                  results[index] === 'correct' ? 'bg-correct-soft text-emerald-700' : 'bg-wrong-soft text-rose-700',
                )}>{RESULT_LABEL[results[index]]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        {mode === 'study' ? (
          allMarked ? (
            <Button full size="lg" onClick={finishStudy} data-sentence-continue>{'次へ'}</Button>
          ) : (
            <div className="rounded-2xl bg-white px-4 py-3 shadow-card" data-sentence-mark-rest-row>
              <p className="text-center text-sm font-bold text-ink/60" data-sentence-continue-note>
                {`あと${unmarkedCount}語に覚えた／まだを付けると、次へ進めます。`}
              </p>
              <p className="mt-2 text-xs font-bold text-ink/50">
                {unmarkedCount === targets.length ? `${targets.length}語にまとめて付ける` : `残りの${unmarkedCount}語にまとめて付ける`}
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {['forgot', 'remembered'].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => markRest(value)}
                    className={cx(
                      'min-h-11 rounded-xl border-2 bg-white px-3 text-sm font-extrabold',
                      value === 'remembered' ? 'border-emerald-300 text-emerald-800' : 'border-rose-300 text-rose-800',
                    )}
                    data-sentence-mark-rest={value}
                  >
                    {`全部${RESULT_LABEL[value]}`}
                  </button>
                ))}
              </div>
            </div>
          )
        ) : done ? (
          <Button full size="lg" onClick={onContinue} data-sentence-continue>{'次へ'}</Button>
        ) : null}
      </div>
    </div>
  )
}

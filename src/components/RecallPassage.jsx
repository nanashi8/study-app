import { useEffect, useMemo, useRef, useState } from 'react'
import { recallParts } from '../lib/wordSentences.js'
import { Button, cx } from './ui.jsx'
import { playResultSound } from '../lib/soundEffects.js'

// 暗記カード10枚のあとに、文章の前後を手がかりにして10語の意味を思い出す（依頼 requests/2026-12-22-recall-passages-all.json）。
// 初めは手がかりも意味も出さない。「手がかり」で本文のその部分を黄色くし、「意味を見る」で文中の意味と説明を出す。
//   自力で思い出せた → 覚えた（remembered）
//   手がかりで思い出せた・思い出せなかった → まだ（forgot。早めにもう一度出る）
// 語は本文の好きな順に押せる。10語とも終わったら結果と和訳を出し、「次へ」で暗記に戻る。

const GROUPS = [
  ['missed', '思い出せなかった', 'text-rose-700'],
  ['hinted', '手がかりで思い出せた', 'text-amber-800'],
  ['recalled', '自力で思い出せた', 'text-emerald-700'],
]
const MARK_CLASS = {
  recalled: 'border-emerald-500 text-emerald-700',
  hinted: 'border-amber-500 text-amber-800',
  missed: 'border-rose-500 text-rose-700',
}

export function RecallPassage({ sentence, onComplete, onContinue }) {
  const { targets } = sentence
  const [marks, setMarks] = useState({})
  const [current, setCurrent] = useState(0)
  const [hinted, setHinted] = useState(false)
  const [shown, setShown] = useState(false)
  const box = useRef(null)
  const done = Object.keys(marks).length === targets.length
  const clueShown = !done && (hinted || shown)
  const parts = useMemo(() => recallParts(sentence, clueShown ? current : null), [sentence, clueShown, current])
  const target = targets[current]

  // 本文の枠の中を、今の語と手がかりがいっしょに見える位置へ動かす。
  useEffect(() => {
    const frame = box.current
    const spots = frame ? [...frame.querySelectorAll('[data-recall-current], mark')] : []
    if (!spots.length) return
    const origin = frame.getBoundingClientRect().top - frame.scrollTop
    const top = Math.min(...spots.map((spot) => spot.getBoundingClientRect().top)) - origin
    const bottom = Math.max(...spots.map((spot) => spot.getBoundingClientRect().bottom)) - origin
    frame.scrollTop = (top + bottom - frame.clientHeight) / 2
  }, [current, clueShown, done])

  const choose = (index) => {
    if (done || shown || marks[index] || index === current) return
    setCurrent(index)
    setHinted(false)
  }

  const judge = (remembered) => {
    const mark = !remembered ? 'missed' : hinted ? 'hinted' : 'recalled'
    playResultSound(remembered ? 'remembered' : 'forgot')
    const next = { ...marks, [current]: mark }
    setMarks(next)
    setHinted(false)
    setShown(false)
    const rest = targets.map((_, index) => index).filter((index) => !next[index])
    if (rest.length) setCurrent(rest.find((index) => index > current) ?? rest[0])
    else onComplete?.(targets.map(({ wordId }, index) => ({ wordId, result: next[index] === 'recalled' ? 'remembered' : 'forgot' })))
  }

  return (
    <div className="mx-auto w-full max-w-xl" data-word-sentence="recall" data-word-sentence-id={sentence.id}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-brand-700">{'文章で思い出す'}</p>
        {!done && <p className="text-xs font-bold text-ink/50">{`残り ${targets.length - Object.keys(marks).length} 語`}</p>}
      </div>

      <div
        ref={box}
        tabIndex={0}
        className={cx('relative mt-2 rounded-2xl bg-white px-4 py-3 text-lg font-bold leading-loose text-ink shadow-card', !done && 'max-h-[38vh] overflow-y-auto')}
        data-word-sentence-text
      >
        {parts.map((part, key) => {
          let node = part.text
          if (part.target !== undefined) {
            const index = part.target
            const active = !done && index === current
            const className = cx('rounded border-b-[3px] px-0.5', active ? 'border-brand-700 bg-brand-700 text-white' : MARK_CLASS[marks[index]] ?? 'border-brand-300 text-brand-700')
            node = !done && !shown && !marks[index]
              ? <button type="button" onClick={() => choose(index)} className={className} data-sentence-target={index} data-recall-current={active ? '' : undefined}>{part.text}</button>
              : <span className={className} data-sentence-target={index} data-recall-current={active ? '' : undefined}>{part.text}</span>
          }
          return part.clue ? <mark key={key} className="bg-amber-200 text-ink">{node}</mark> : <span key={key}>{node}</span>
        })}
      </div>

      {!done && (
        <div className="mt-3 rounded-2xl bg-white px-4 py-3 shadow-card" data-recall-question>
          <p className="font-display text-xl font-extrabold text-ink">{target.form}</p>
          {shown ? (
            <>
              <p className="mt-1 text-lg font-extrabold text-brand-700" data-recall-gloss>{target.gloss}</p>
              <p className="mt-1 text-sm font-bold text-ink/70" data-recall-why>{target.why}</p>
            </>
          ) : (
            <p className="mt-1 text-sm font-bold text-ink/60">{hinted ? '黄色いところから、意味を思い出す' : 'この文での意味を思い出す'}</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {shown ? (
              <>
                <Button variant="soft" className="whitespace-nowrap !px-1" onClick={() => judge(false)} data-recall-judge="forgot">{'思い出せなかった'}</Button>
                <Button onClick={() => judge(true)} data-recall-judge="remembered">{'思い出せた'}</Button>
              </>
            ) : (
              <>
                {!hinted && <Button variant="soft" onClick={() => setHinted(true)} data-recall-hint>{'手がかり'}</Button>}
                <Button className={hinted ? 'col-span-2' : undefined} onClick={() => setShown(true)} data-recall-show>{'意味を見る'}</Button>
              </>
            )}
          </div>
        </div>
      )}

      {done && (
        <>
          <div className="mt-3 rounded-2xl bg-white px-4 py-3 shadow-card" data-word-sentence-ja>
            <p className="font-bold text-ink">{sentence.ja}</p>
          </div>
          <div className="mt-3 rounded-2xl bg-white px-4 py-3 shadow-card" data-sentence-result>
            {GROUPS.map(([mark, label, tone]) => {
              const list = targets.filter((_, index) => marks[index] === mark)
              if (!list.length) return null
              return (
                <div key={mark} className="py-1.5" data-recall-group={mark}>
                  <p className={cx('text-xs font-extrabold', tone)}>{label}</p>
                  <ul>
                    {list.map(({ wordId, form, gloss }) => (
                      <li key={wordId} className="py-1 text-sm font-bold"><span className="font-display text-ink">{form}</span>{'　'}<span className="text-ink/60">{gloss}</span></li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
          <div className="mt-4"><Button full size="lg" onClick={onContinue} data-sentence-continue>{'次へ'}</Button></div>
        </>
      )}
    </div>
  )
}

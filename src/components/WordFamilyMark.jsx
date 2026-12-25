// 苦手の語のすぐあとに続けて出した派生語の印（wordFamilyFollow.js）。英単語の暗記カードと、意味・スペルのテストで同じ見た目。
// 2026-12-15 から、まちがえた語のすぐ前に出した下の級の語は「feasibility の土台の語・2級」。
// スペルのテストは、もとの語のつづりが答えの手がかりになりすぎるので、語を書かずに「苦手の語の派生語」と出す。
import { baseWordsOf, wordFamilyMarkLabel } from '../lib/wordFamilyFollow.js'
import { MeaningText } from './MeaningText.jsx'
import { LEVELS_BY_ID } from '../data/levels.js'
import { cx } from './ui.jsx'

export function WordFamilyMark({ item, hideHeadWord = false, className = '' }) {
  const family = item?.familyOf
  if (!family) return null
  const text = hideHeadWord
    ? `${family.before ? 'まちがえた語の土台の語' : '苦手の語の派生語'}${family.levelId ? `・${LEVELS_BY_ID[family.levelId]?.label ?? ''}` : ''}`
    : wordFamilyMarkLabel(item)
  return (
    <p
      className={cx('rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-700', className)}
      data-word-family-mark={family.id}
    >
      {text}
    </p>
  )
}

const BASE_TITLES = {
  form: '土台の語',
  origin: '同じ語源のやさしい語',
  synonym: '意味の近いやさしい語',
}

/**
 * まちがえた語の答え合わせに添える、戻って確かめる基本の語（wordFamilyFollow.js の baseWordsOf）。
 * 2026-12-15 の依頼：feasibility をまちがえたら「土台の語：feasible（2級）実行可能な」を見せる。
 * 2026-12-25 の依頼：全見出し語へ広げた。何のつながりかは見出しで分け、語源でつながる語には共通の元の語を添える。
 * 暗記カードは最後の答えが「まだ」の語の裏、意味・スペルのテストは不正解の答え合わせに出す。
 */
export function LowerLevelFamilyNote({ word, className = '' }) {
  if (!word || word.custom) return null
  const base = baseWordsOf(word.id)
  if (!base) return null
  return (
    <div
      className={cx('rounded-2xl bg-amber-50 p-3 text-left ring-1 ring-amber-200', className)}
      data-lower-level-family={word.id}
      data-base-kind={base.kind}
    >
      <p className="text-sm font-extrabold text-amber-700">{BASE_TITLES[base.kind]}</p>
      <ul className="mt-1 space-y-1">
        {base.words.map((item) => (
          <li key={item.id} className="text-sm font-bold text-ink" data-lower-level-family-word={item.id}>
            <span className="font-display font-extrabold">{item.word}</span>
            <span className="text-ink/50">（{item.levelLabel}）</span>
            {' '}
            <MeaningText>{item.meaning}</MeaningText>
          </li>
        ))}
      </ul>
      {base.origin && (
        <p className="mt-1 text-xs font-bold text-ink/60" data-base-origin>
          {`どちらも${base.origin}から来た語`}
        </p>
      )}
    </div>
  )
}

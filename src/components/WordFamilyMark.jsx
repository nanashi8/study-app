// 苦手の語のすぐあとに続けて出した派生語の印（wordFamilyFollow.js）。英単語の暗記カードと、意味・スペルのテストで同じ見た目。
// スペルのテストは、もとの語のつづりが答えの手がかりになりすぎるので、語を書かずに「苦手の語の派生語」と出す。
import { wordFamilyMarkLabel } from '../lib/wordFamilyFollow.js'
import { LEVELS_BY_ID } from '../data/levels.js'
import { cx } from './ui.jsx'

export function WordFamilyMark({ item, hideHeadWord = false, className = '' }) {
  const family = item?.familyOf
  if (!family) return null
  const text = hideHeadWord
    ? `苦手の語の派生語${family.levelId ? `・${LEVELS_BY_ID[family.levelId]?.label ?? ''}` : ''}`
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

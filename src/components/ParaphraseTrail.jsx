import { Fragment } from 'react'
import { cx } from './ui.jsx'

// 言い換えを追う図解（requests/2026-12-20-reading-method-with-marks.json）。
// 問題の解説で、同じことを言っている語句を、どこにあるか（第N文・設問・正解）つきで ＝ でつないで見せる。
// chains は [[ [2, '語句'], [5, '語句'], ['選', '語句'] ], …]。数は何文目か、'設' は設問、'選' は正解の選択肢。
const PLACE = Object.freeze({ 設: '設問', 選: '正解' })

export function ParaphraseTrail({ chains, lang = 'ja', className }) {
  if (!chains?.length) return null
  return (
    <div className={cx('rounded-xl bg-emerald-50/70 px-3 py-2.5 ring-1 ring-emerald-100', className)} data-paraphrase-trail={chains.length}>
      <p className="text-[10px] font-extrabold text-emerald-700">{'言い換えを追う'}</p>
      <div className="mt-1 space-y-2.5">
        {chains.map((chain, chainIndex) => (
          <ol key={chainIndex} className="space-y-0.5" data-paraphrase-chain={chain.length}>
            {chain.map(([at, phrase], index) => (
              <Fragment key={`${at}-${phrase}`}>
                {index > 0 && <li aria-hidden="true" className="pl-[3.6rem] text-sm font-black leading-none text-emerald-500">{'＝'}</li>}
                <li className="flex items-baseline gap-2">
                  <span
                    className={cx(
                      'w-12 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[10px] font-black',
                      typeof at === 'number' ? 'bg-white text-emerald-700 ring-1 ring-emerald-200' : 'bg-emerald-600 text-white',
                    )}
                  >
                    {typeof at === 'number' ? `第${at}文` : PLACE[at]}
                  </span>
                  <span lang={lang} className={cx('min-w-0 font-extrabold leading-relaxed text-ink', lang === 'en' ? 'text-english' : 'text-sm')}>{phrase}</span>
                </li>
              </Fragment>
            ))}
          </ol>
        ))}
      </div>
    </div>
  )
}

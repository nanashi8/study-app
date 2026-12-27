import { MeaningText } from './MeaningText.jsx'
import { sentenceSize } from '../lib/englishText.js'
import { cx } from './ui.jsx'
import { splitUsageWrong } from '../lib/wordUsageRule.js'

/** 語の語法（data/word-usage-junior.js・word-usage-high.js・word-usage-top.js）。使う形・決まり・正しい例・まちがえやすい例を1まとまりで出す。 */
export function WordUsageRule({ rule }) {
  const [pattern, text, example, ja, wrongText] = rule
  const wrong = splitUsageWrong(wrongText)
  return (
    <div className="space-y-1.5" data-word-usage-rule>
      <p className={cx('font-display font-extrabold leading-snug text-ink', sentenceSize(pattern, 'text-base'))} data-explain-exempt="用例">{pattern}</p>
      <p className="text-sm font-bold leading-relaxed text-amber-900/90" data-explain-exempt="語法"><MeaningText>{text}</MeaningText></p>
      <div className="flex gap-2">
        <span className="shrink-0 font-extrabold text-emerald-700" aria-label="正しい例">○</span>
        <div className="min-w-0">
          <p className="text-english font-bold text-ink" data-explain-exempt="例文">{example}</p>
          <p className="text-xs font-bold text-ink/60" data-explain-exempt="例文"><MeaningText>{ja}</MeaningText></p>
        </div>
      </div>
      {wrong.text && (
        <div className="flex gap-2">
          <span className="shrink-0 font-extrabold text-rose-600" aria-label={wrong.note ? '注意する例' : '誤りの例'}>{wrong.note ? '△' : '×'}</span>
          <div className="min-w-0">
            <p className="text-english font-bold text-ink/70" data-explain-exempt="用例">{wrong.text}</p>
            {wrong.note && <p className="text-xs font-bold text-ink/60" data-explain-exempt="用例"><MeaningText>{wrong.note}</MeaningText></p>}
          </div>
        </div>
      )}
    </div>
  )
}

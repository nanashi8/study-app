import { Lightbulb } from './Icons.jsx'
import { RefExample, RefParts } from './GrammarReferenceParts.jsx'
import { cx } from './ui.jsx'

// 解説のすぐ下に出す「なぜ、この語順・この形になるのか」。
// 問いは学習者の疑問の言葉そのままなので、欄の見出しは付けない。
export function GrammarWhys({ whys, className = '' }) {
  if (!whys?.length) return null
  return (
    <ul className={cx('space-y-3 rounded-xl bg-amber-50 px-3 py-2.5 ring-1 ring-amber-100', className)} data-grammar-whys>
      {whys.map(({ id, q: question, a: answer, ex: examples }) => (
        <li key={id} data-grammar-why={id}>
          <p className="flex gap-1.5 text-sm font-extrabold leading-relaxed text-amber-800">
            <Lightbulb size={15} className="mt-1 shrink-0 text-amber-500" />
            <span className="min-w-0">{question}</span>
          </p>
          {[answer].flat().map((paragraph, index) => (
            <p key={index} className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{paragraph}</p>
          ))}
          {examples?.map((example) => (
            <div key={example.en} className="mt-1.5 rounded-lg bg-white/80 px-2.5 py-1.5">
              <p lang="en" className="text-english font-bold leading-relaxed text-ink">{example.en}</p>
              <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55">{example.ja}</p>
            </div>
          ))}
        </li>
      ))}
    </ul>
  )
}

// 参考書のページ用。英単語と用語は、本文と同じように押すと意味が出る。
export function ReferenceWhys({ whys, onPick, active }) {
  if (!whys?.length) return null
  return (
    <section data-grammar-ref-whys>
      <h2 className="mb-2 flex items-center gap-1.5 text-[13px] font-extrabold text-amber-700">
        <Lightbulb size={16} /> なぜ、そうなる？
      </h2>
      <div className="space-y-2">
        {whys.map((why) => (
          <div key={why.id} className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-100" data-grammar-why={why.id}>
            <p className="text-[15px] font-extrabold leading-relaxed text-amber-800">
              <RefParts parts={why.qParts} onPick={onPick} active={active} />
            </p>
            {why.aParts.map((paragraph, index) => (
              <p key={index} className="mt-1 text-[15px] font-bold leading-relaxed text-ink/80">
                <RefParts parts={paragraph} onPick={onPick} active={active} />
              </p>
            ))}
            {why.examples.map((example) => (
              <RefExample key={example.en} example={example} onPick={onPick} active={active} className="mt-2" />
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

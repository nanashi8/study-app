import { ArrowRight, BookOpen } from './Icons.jsx'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'

// 段落解説（英語の長文の4画面で共通。②〜⑤の段で、画面下部の「段落解説」を押すと出す）。
// guides … [{ role, summary, connection, strategy }]（段落の順。src/data/reading-paragraph-guides.js）

// 本文の頭に出す、段落の流れ（段落ごとの役割を矢印でつなぐ）。numbers は段落の番号（節の途中から始まるロングリーディング用）。
export function ParagraphFlow({ guides, numbers = null }) {
  if (!guides?.length) return null
  return (
    <section className="mb-3 border-y border-emerald-100 bg-emerald-50/70 px-3 py-3" data-paragraph-flow={guides.length}>
      <div className="mb-2 flex items-center gap-1.5 text-emerald-800">
        <BookOpen size={15} />
        <h2 className="text-xs font-extrabold">パラグラフリーディングの流れ</h2>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max items-center gap-1">
          {guides.map((guide, index) => (
            <div key={index} className="flex items-center gap-1">
              <div className="w-28 border border-emerald-200 bg-white px-2 py-1.5 text-center">
                <div className="text-[10px] font-black text-emerald-600">P{numbers?.[index] ?? index + 1}</div>
                <div className="text-xs font-bold text-ink">{guide.role}</div>
              </div>
              {index < guides.length - 1 && (
                <ArrowRight size={15} className="shrink-0 text-emerald-400" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// 段落の下に出す、その段落の解説。
export function ParagraphGuideNote({ guide, number }) {
  if (!guide) return null
  return (
    <div className="mt-2 border-l-2 border-emerald-300 bg-emerald-50/60 px-3 py-2 text-sm leading-relaxed" data-paragraph-guide={number}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-black text-emerald-700">P{number}</span>
        <span className="font-extrabold text-ink">{guide.role}</span>
      </div>
      <p className="mt-1 font-bold text-ink/70">
        要旨：{guide.summary}
      </p>
      <p className="mt-1 font-bold text-emerald-800">
        前後関係：{guide.connection}
      </p>
      <p className="mt-1 text-xs font-bold text-ink/55">
        読み方：{guide.strategy}
      </p>
      {(guide.applied ?? []).map((item) => (
        // 段落ごとの通し解説：当てはめたルールと分かったこと（requests/2026-12-16-rule-application-references.json）。
        <div key={item.rule} className="mt-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs font-bold leading-relaxed" data-paragraph-applied={item.rule}>
          <p className="text-violet-700">{'当てはめたルール：'}{READING_RULES_BY_ID[item.rule]?.title ?? ''}</p>
          <p className="mt-0.5 text-ink/70">{'分かったこと：'}{item.found}</p>
        </div>
      ))}
    </div>
  )
}

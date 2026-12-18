import { Card, cx } from './ui.jsx'
import {
  PARAGRAPH_READING,
  PARAGRAPH_READING_GENRES,
  ROLE_SET_BY_GENRE,
  SENTENCE_ROLES,
  SENTENCE_ROLE_SETS,
} from '../data/reading-instructor-guide.js'

// 要点のページに載せる、読解方法の講師の解説（requests/2026-12-18-reading-key-points-guides.json）。
// 長文ごとの講師の解説・文の役割（英米の英語教育の呼び名）・パラグラフリーディング、ルールと記号に添える講師のひとこと。

/** 本文の1文（第N文・英文・和訳）。 */
function QuotedSentence({ number, sentence }) {
  if (!sentence) return null
  return (
    <div className="rounded-lg bg-white/80 px-2.5 py-1.5">
      <p className="text-[11px] font-black text-ink/45">{`第${number}文`}</p>
      <p className="text-[13px] font-bold leading-relaxed text-ink" lang="en">{sentence.en}</p>
      {sentence.ja && <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/50">{sentence.ja}</p>}
    </div>
  )
}

/** 長文ごとの講師の解説：読む前に決めること・止まる文と気づくこと・設問の根拠とひっかけ。 */
export function InstructorCommentary({ note, sentences }) {
  if (!note) return null
  return (
    <Card className="p-4" data-reading-instructor-commentary={note.points.length}>
      <h2 className="text-xs font-extrabold text-indigo-700">{'講師の解説'}</h2>
      <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink" data-reading-instructor-lead>{note.lead}</p>
      <ol className="mt-3 space-y-2.5">
        {note.points.map(([at, text]) => (
          <li key={at} className="space-y-1.5 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2.5" data-reading-instructor-point={at}>
            <QuotedSentence number={at} sentence={sentences[at - 1]} />
            <p className="text-sm font-bold leading-relaxed text-ink/80">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5" data-reading-instructor-exam>
        <p className="text-[11px] font-black text-amber-800">{'設問の解き方'}</p>
        <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/80">{note.exam}</p>
      </div>
    </Card>
  )
}

/** 文の役割：論説・説明文は段落の型、物語はストーリーマップ、案内・手紙は目的とお願い。 */
export function SentenceRoles({ note, sentences, genre }) {
  const set = SENTENCE_ROLE_SETS[ROLE_SET_BY_GENRE[genre]]
  if (!note?.roles?.length || !set) return null
  const used = [...new Set(note.roles.map(([, role]) => role))]
  return (
    <Card className="p-4" data-reading-sentence-roles={ROLE_SET_BY_GENRE[genre]}>
      <h2 className="text-xs font-extrabold text-teal-700">{set.title}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{set.lead}</p>
      <ol className="mt-3 space-y-2">
        {note.roles.map(([at, role]) => (
          <li key={`${at}-${role}`} className="space-y-1.5 rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2.5" data-reading-sentence-role={role}>
            <p className="text-xs font-black text-teal-800">
              {SENTENCE_ROLES[role].name}
              <span className="ml-1.5 text-[11px] font-bold text-ink/45" lang="en">{SENTENCE_ROLES[role].en}</span>
              <span className="ml-1.5 text-[11px] font-bold text-ink/55">{SENTENCE_ROLES[role].short}</span>
            </p>
            <QuotedSentence number={at} sentence={sentences[at - 1]} />
          </li>
        ))}
      </ol>
      <details className="mt-3 rounded-xl border border-teal-100 bg-white" data-reading-sentence-role-guide>
        <summary className="cursor-pointer list-none px-3 py-2.5 text-xs font-extrabold text-teal-800">{'役割の見分け方（講師の解説）'}</summary>
        <dl className="space-y-2 border-t border-teal-100 px-3 pb-3 pt-2.5">
          {used.map((role) => (
            <div key={role}>
              <dt className="text-xs font-extrabold text-ink">{SENTENCE_ROLES[role].name}</dt>
              <dd className="mt-0.5 text-xs font-bold leading-relaxed text-ink/65">{SENTENCE_ROLES[role].text}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Card>
  )
}

/** パラグラフリーディング（論説文・説明文だけ）。 */
export function ParagraphReading({ genre }) {
  if (!PARAGRAPH_READING_GENRES.includes(genre)) return null
  return (
    <Card className="p-4" data-reading-paragraph-reading>
      <h2 className="text-xs font-extrabold text-sky-700">
        {PARAGRAPH_READING.title}
        <span className="ml-1.5 text-[11px] font-bold text-ink/45" lang="en">{PARAGRAPH_READING.en}</span>
      </h2>
      <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink/80">{PARAGRAPH_READING.text}</p>
      <ol className="mt-3 space-y-1.5">
        {PARAGRAPH_READING.steps.map((step, index) => (
          <li key={step} className="flex gap-2 text-xs font-bold leading-relaxed text-ink/75">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] font-black text-white">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-3 space-y-1.5 rounded-xl bg-amber-50 px-3 py-2.5">
        {PARAGRAPH_READING.cautions.map((caution) => (
          <li key={caution} className="text-[11px] font-bold leading-relaxed text-amber-900">{caution}</li>
        ))}
      </ul>
    </Card>
  )
}

/** 読解ルール・記号・読む手順に添える、講師のひとこと。 */
export function InstructorNote({ text, className, compact = false }) {
  if (!text) return null
  return (
    <p
      className={cx('rounded-lg border-l-4 border-indigo-300 bg-indigo-50/70 font-bold leading-relaxed text-ink/75', compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs', className)}
      data-instructor-note
    >
      <span className="font-black text-indigo-700">{'講師のひとこと：'}</span>{text}
    </p>
  )
}

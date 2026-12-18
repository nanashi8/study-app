import { Card, cx } from './ui.jsx'
import { MarkText } from './MarkFigure.jsx'
import {
  PARAGRAPH_READING,
  PARAGRAPH_READING_GENRES,
  ROLE_SET_BY_GENRE,
  SENTENCE_ROLES,
  SENTENCE_ROLE_SETS,
} from '../data/reading-instructor-guide.js'

// 要点のページに載せる、読解方法の解説（requests/2026-12-18-reading-key-points-guides.json）。
// 読む前の要点のページに出す、文章の種類ごとの読み方の型・パラグラフリーディング、ルールと記号に添える講師のひとこと。
// 本文の中身に触れる解説（文の役割の文・読み方の一言・言い換え）は④文型（SvocReadingGuide.jsx）に出す
// （requests/2026-12-18-reading-key-points-no-spoiler.json）。

/** 文章の種類ごとの読み方の型（論説・説明文は段落の型、物語はストーリーマップ、案内・手紙は目的とお願い）。
 * 読む前の要点のページに出すので、本文の文は引かず、役割の名前と見分け方だけを出す。 */
export function ReadingTypeGuide({ genre }) {
  const setId = ROLE_SET_BY_GENRE[genre]
  const set = SENTENCE_ROLE_SETS[setId]
  if (!set) return null
  return (
    <Card className="p-4" data-reading-type-guide={setId}>
      <h2 className="text-xs font-extrabold text-teal-700">{set.title}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60"><MarkText>{set.guide}</MarkText></p>
      <dl className="mt-3 space-y-2">
        {set.roles.map((role) => (
          <div key={role} className="rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2.5" data-reading-type-role={role}>
            <dt className="text-xs font-black text-teal-800">
              {SENTENCE_ROLES[role].name}
              <span className="ml-1.5 text-[11px] font-bold text-ink/45" lang="en">{SENTENCE_ROLES[role].en}</span>
              <span className="ml-1.5 text-[11px] font-bold text-ink/55">{SENTENCE_ROLES[role].short}</span>
            </dt>
            <dd className="mt-1 text-xs font-bold leading-relaxed text-ink/70"><MarkText>{SENTENCE_ROLES[role].text}</MarkText></dd>
          </div>
        ))}
      </dl>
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
      <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink/80"><MarkText>{PARAGRAPH_READING.text}</MarkText></p>
      <ol className="mt-3 space-y-1.5">
        {PARAGRAPH_READING.steps.map((step, index) => (
          <li key={step} className="flex gap-2 text-xs font-bold leading-relaxed text-ink/75">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] font-black text-white">{index + 1}</span>
            <span><MarkText>{step}</MarkText></span>
          </li>
        ))}
      </ol>
      <ul className="mt-3 space-y-1.5 rounded-xl bg-amber-50 px-3 py-2.5">
        {PARAGRAPH_READING.cautions.map((caution) => (
          <li key={caution} className="text-[11px] font-bold leading-relaxed text-amber-900"><MarkText>{caution}</MarkText></li>
        ))}
      </ul>
    </Card>
  )
}

/** 読解ルール・記号・読む手順に添える、読み方のひとこと（見出しの札は付けない。requests/2026-12-18-remove-instructor-labels.json）。 */
export function InstructorNote({ text, className, compact = false }) {
  if (!text) return null
  return (
    <p
      className={cx('rounded-lg border-l-4 border-indigo-300 bg-indigo-50/70 font-bold leading-relaxed text-ink/75', compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs', className)}
      data-instructor-note
    >
      <MarkText>{text}</MarkText>
    </p>
  )
}

import { SENTENCE_ROLES } from '../data/reading-instructor-guide.js'
import { READING_INSTRUCTOR_NOTES } from '../data/reading-instructor-notes.js'
import { READING_GISTS } from '../data/reading-gists.js'
import { MarkText } from './MarkFigure.jsx'

// 本文の中身に触れる読み方の解説（requests/2026-12-18-reading-key-points-no-spoiler.json）。
// 要点のページ（読む前）には出さず、④文型（段落ごとの解説・文ごとの読み方の一言）、⑤和訳の最後（主張・結末）、
// ⑥問題で答えたあと（設問の解き方）に出す。

/** ④文型：文の下に出す、文の役割の札・読み方の一言・言い換え。 */
export function SvocSentenceNote({ note }) {
  if (!note || (!note.roles.length && !note.point && !note.restates.length)) return null
  return (
    <div className="mt-2 space-y-1.5 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2" data-svoc-sentence-note>
      {note.roles.length > 0 && (
        <p className="flex flex-wrap gap-1">
          {note.roles.map((role) => (
            <span key={role} className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-black text-teal-800" data-svoc-sentence-role={role}>
              {SENTENCE_ROLES[role]?.name}
            </span>
          ))}
        </p>
      )}
      {note.point && (
        <p className="text-[13px] font-bold leading-relaxed text-ink/80" data-svoc-sentence-point>
          <MarkText>{note.point}</MarkText>
        </p>
      )}
      {note.restates.map((item) => (
        <p key={item.from} className="text-[13px] font-bold leading-relaxed text-ink/80" data-svoc-restates={item.from}>
          <span className="font-black text-rose-700">{`第${item.from}文の言い換え：`}</span><MarkText>{item.text}</MarkText>
        </p>
      ))}
    </div>
  )
}

/** ④文型：段落の下に出す、トピックセンテンス（と読める手がかり）・要旨・前後の流れ・読み方。 */
export function SvocParagraphGuide({ paragraph, number = paragraph?.number }) {
  if (!paragraph) return null
  return (
    <div className="mt-3 space-y-1.5 border-l-2 border-emerald-300 bg-emerald-50/60 px-3 py-2 text-sm leading-relaxed" data-svoc-paragraph-guide={number}>
      <p className="font-black text-emerald-800">
        {`第${number}段落の読み方`}
        {paragraph.role && <span className="ml-2 font-extrabold text-ink">{paragraph.role}</span>}
      </p>
      {paragraph.keyIndex != null ? (
        <p className="font-bold text-ink/80" data-svoc-topic-sentence={paragraph.keyIndex + 1}>
          <span className="font-black text-rose-700">{`トピックセンテンス：第${paragraph.keyIndex + 1}文。`}</span>
          <MarkText>{paragraph.clue}</MarkText>
        </p>
      ) : paragraph.skip ? (
        <p className="font-bold text-ink/65" data-svoc-topic-sentence="none">
          <span className="font-black text-ink/70">{'トピックセンテンス：なし。'}</span>
          {`${paragraph.skip}ので、支える文をまとめて要旨を自分で一文にします。`}
        </p>
      ) : null}
      {paragraph.summary && <p className="font-bold text-ink/70"><span className="text-emerald-700">{'要旨：'}</span><MarkText>{paragraph.summary}</MarkText></p>}
      {paragraph.connection && <p className="font-bold text-emerald-900"><span className="text-emerald-700">{'流れ：'}</span><MarkText>{paragraph.connection}</MarkText></p>}
      {paragraph.strategy && <p className="text-xs font-bold text-ink/55"><span className="text-emerald-700">{'読み方：'}</span><MarkText>{paragraph.strategy}</MarkText></p>}
    </div>
  )
}

/** ⑤和訳の本文の下：読み終えたあとに確かめる主張・結末。 */
export function GistAfterReading({ id }) {
  const gist = READING_GISTS[id]
  if (!gist) return null
  return (
    <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/70 px-4 py-3" data-gist-after-reading={gist.label}>
      <p className="text-xs font-black text-rose-700">{`読み終えたら確かめる：${gist.label}`}</p>
      <p className="mt-1 text-sm font-bold leading-relaxed text-ink">{gist.text}</p>
    </div>
  )
}

/** ⑥問題：答えたあとに出す、設問の解き方とひっかけ。 */
export function ExamAfterAnswer({ id }) {
  const exam = READING_INSTRUCTOR_NOTES[id]?.exam
  if (!exam) return null
  return (
    <div className="mt-3 rounded-2xl bg-amber-50 px-4 py-3" data-exam-after-answer>
      <p className="text-xs font-black text-amber-800">{'設問の解き方'}</p>
      <p className="mt-1 text-sm font-bold leading-relaxed text-ink/80"><MarkText>{exam}</MarkText></p>
    </div>
  )
}

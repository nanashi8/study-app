import { MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE } from '../data/mark-guide.js'
import { MARK_INSTRUCTOR_NOTES, MARK_STEP_INSTRUCTOR_NOTES } from '../data/reading-instructor-guide.js'
import { InstructorNote } from './ReadingInstructorSections.jsx'
import { MARK_SAMPLE_WORDS, MarkFigure, MarkText } from './MarkFigure.jsx'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { Card, cx } from './ui.jsx'
import { ArrowRight } from './Icons.jsx'

// 英語の長文の①準備に出す「④文型の記号の見方」（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// guide … markGuideForText の返り値。onOpenSvoc … ④文型へ進む（なければボタンを出さない）。
// 記号の付く語は、④と同じ見た目の手がかり（図形は記号の札、指示語は二重下線、主張は波線、トピックセンテンスは薄い赤）で示す。

const SHAPE_IDS = new Set(['contrast', 'forward', 'reason', 'summary', 'add', 'question'])

function RuleNames({ ids }) {
  const titles = ids.map((id) => READING_RULES_BY_ID[id]?.title).filter(Boolean)
  if (!titles.length) return null
  return (
    <ul className="mt-1.5 space-y-0.5" data-mark-guide-rules>
      {titles.map((title) => (
        <li key={title} className="text-[11px] font-extrabold leading-relaxed text-brand-700">
          <span aria-hidden="true">🪧 </span>{title}
        </li>
      ))}
    </ul>
  )
}


// 記号ごとの解説。本文の実例とこの長文のトピックセンテンスの一覧は出さない（読む前の①準備・要点のページでは中身をばらさない。
// 実際の文は④文型で見る。requests/2026-12-18-reading-key-points-no-spoiler.json）。
function KindCard({ kind }) {
  const present = kind.count > 0 && kind.example
  return (
    <details
      className="group rounded-xl border border-brand-100 bg-white"
      data-mark-guide-kind={kind.id}
      data-mark-guide-count={kind.count}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5">
        <span className="flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1 text-[13px] font-bold text-ink" data-mark-guide-symbol={kind.id} aria-label={kind.symbol}>
          <MarkFigure kind={kind.id} word={MARK_SAMPLE_WORDS[kind.id]} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-extrabold text-ink">{kind.name}</span>
        <span className={cx('shrink-0 text-[11px] font-extrabold tabular-nums', present ? 'text-brand-600' : 'text-ink/35')}>
          {present ? `${kind.count}か所` : 'この長文になし'}
        </span>
        <span className="text-xs font-black text-brand-400 transition-transform group-open:rotate-90" aria-hidden="true">›</span>
      </summary>
      <div className="space-y-2.5 border-t border-brand-100 px-3 pb-3 pt-2.5 text-xs font-bold leading-relaxed text-ink/70">
        <p><MarkText>{kind.means}</MarkText></p>
        <p><span className="text-brand-600">{'見分ける手がかり：'}</span><MarkText>{kind.words}</MarkText></p>
        <div>
          <div className="text-brand-600">{'判断のしかた'}</div>
          <ol className="mt-1 space-y-1">
            {kind.judge.map((line, index) => (
              <li key={line} className="flex gap-2">
                <span className="font-black text-brand-500">{index + 1}</span>
                <span><MarkText>{line}</MarkText></span>
              </li>
            ))}
          </ol>
        </div>
        <p><span className="text-brand-600">{'④文型では：'}</span><MarkText>{kind.svoc}</MarkText></p>
        <InstructorNote text={MARK_INSTRUCTOR_NOTES[kind.id]} compact />
        <div>
          <div className="text-brand-600">{'使う読解ルール'}</div>
          <RuleNames ids={kind.rules} />
        </div>
      </div>
    </details>
  )
}

export function SvocMarkGuide({ guide, onOpenSvoc, className, contextId }) {
  if (!guide) return null
  return (
    <Card className={cx('p-4', className)} data-prep-mark-guide={contextId ?? ''}>
      <div className="text-xs font-extrabold text-ink/45">{'④文型で使う'}</div>
      <h2 className="mt-0.5 font-display text-lg font-extrabold text-ink">{'マークの見方と読み方'}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
        {'④文型では、接続語と問いにマーク、指示語に二重下線、筆者の主張に波線、段落のトピックセンテンス（中心文）に赤を付けます。'}
        {'マークを手がかりに、どこを速く読み、どこで止まるかを決めます。'}
      </p>

      <section className="mt-4" data-mark-guide-steps>
        <h3 className="text-sm font-extrabold text-ink">{'マークとルールで読む手順'}</h3>
        <ol className="mt-2 space-y-2">
          {MARK_READING_STEPS.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-brand-50 px-3 py-2.5" data-mark-guide-step={index + 1}>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold leading-relaxed text-ink"><MarkText>{step.title}</MarkText></div>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/60"><MarkText>{step.text}</MarkText></p>
                  <RuleNames ids={step.rules} />
                  <InstructorNote text={MARK_STEP_INSTRUCTOR_NOTES[index]} compact className="mt-1.5" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-4" data-mark-guide-topic>
        <h3 className="text-sm font-extrabold text-ink">{TOPIC_SENTENCE_GUIDE.title}</h3>
        <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60"><MarkText>{TOPIC_SENTENCE_GUIDE.text}</MarkText></p>
        <div className="mt-2 text-xs font-extrabold text-brand-600">{'見つける手がかり'}</div>
        <ul className="mt-1 space-y-0.5">
          {TOPIC_SENTENCE_GUIDE.clues.map((clue) => (
            <li key={clue} className="text-xs font-bold leading-relaxed text-ink/65"><MarkText>{`・${clue}`}</MarkText></li>
          ))}
        </ul>
        <p className="mt-1.5 text-[11px] font-bold leading-relaxed text-ink/50"><MarkText>{TOPIC_SENTENCE_GUIDE.note}</MarkText></p>

        {guide.whole ? (
          <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-bold leading-relaxed text-ink/65" data-mark-guide-whole>
            {`この長文は${guide.whole}ため、トピックセンテンスのマーク（薄い赤の帯）は付きません。`}
            <MarkText>{guide.wholeAdvice}</MarkText>
          </p>
        ) : (
          <p className="mt-2 rounded-lg bg-rose-50/70 px-2.5 py-2 text-xs font-bold leading-relaxed text-ink/65" data-mark-guide-svoc-topic>
            {'この長文のトピックセンテンスがどの文か、そう読める手がかりは、④文型の段落ごとの解説で確かめます。'}
          </p>
        )}
      </section>

      <section className="mt-4" data-mark-guide-kinds>
        <h3 className="text-sm font-extrabold text-ink">{'マークごとの判断のしかた'}</h3>
        <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">
          {'押すと、マークの意味・判断のしかた・④での見え方が開きます。この長文の実際の文は④文型で確かめます。'}
        </p>
        <div className="mt-2 space-y-2">
          {guide.kinds.map((kind) => <KindCard key={kind.id} kind={kind} />)}
        </div>
      </section>

      {onOpenSvoc && (
        <button
          type="button"
          onClick={onOpenSvoc}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-100 px-3 py-2 text-sm font-extrabold text-brand-700"
          data-mark-guide-open-svoc
        >
          {'④文型でマークを見る'} <ArrowRight size={16} />
        </button>
      )}
    </Card>
  )
}

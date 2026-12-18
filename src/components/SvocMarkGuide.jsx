import { Fragment } from 'react'
import { MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE } from '../data/mark-guide.js'
import { MARK_INSTRUCTOR_NOTES, MARK_STEP_INSTRUCTOR_NOTES } from '../data/reading-instructor-guide.js'
import { InstructorNote } from './ReadingInstructorSections.jsx'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { Card, cx } from './ui.jsx'
import { ArrowRight } from './Icons.jsx'

// 英語の長文の①準備に出す「④文型の記号の見方」（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// guide … markGuideForText の返り値。onOpenSvoc … ④文型へ進む（なければボタンを出さない）。
// 記号の付く語は、④と同じ見た目の手がかり（図形は記号の札、指示語は二重下線、主張は波線、トピックセンテンスは薄い赤）で示す。

const SHAPE_IDS = new Set(['contrast', 'forward', 'reason', 'summary', 'add'])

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

// 例文の1文。kind の記号の付く語だけを示す。
export function MarkedExample({ kind, symbol, words }) {
  return (
    <p
      className={cx(
        'text-[13px] font-bold leading-loose text-ink',
        kind === 'key' && 'rounded-md bg-[#fee2e2] px-1',
      )}
      lang="en"
      data-mark-guide-sentence={kind}
    >
      {words.map((word, index) => {
        const startsRun = word.on && !words[index - 1]?.on
        return (
          <Fragment key={index}>
            {index > 0 && ' '}
            {word.open > 0 && <span className="font-black text-ink/70">{'('.repeat(word.open)}</span>}
            {SHAPE_IDS.has(kind) && startsRun && (
              <span className="mr-0.5 rounded bg-ink px-1 text-[10px] font-black text-white" aria-hidden="true">{symbol}</span>
            )}
            <span
              className={cx(
                word.on && SHAPE_IDS.has(kind) && 'rounded border border-ink px-0.5 font-black',
                word.on && kind === 'ref' && 'underline decoration-double decoration-ink underline-offset-4',
                word.on && (kind === 'wavy' || kind === 'key') && 'underline decoration-wavy decoration-ink underline-offset-4',
              )}
              data-mark-guide-on={word.on ? '' : undefined}
            >
              {word.text}
            </span>
            {word.close > 0 && <span className="font-black text-ink/70">{')'.repeat(word.close)}</span>}
          </Fragment>
        )
      })}
    </p>
  )
}

function KindCard({ kind }) {
  const present = kind.count > 0 && kind.example
  return (
    <details
      className="group rounded-xl border border-brand-100 bg-white"
      data-mark-guide-kind={kind.id}
      data-mark-guide-count={kind.count}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5">
        <span className="flex h-7 min-w-9 shrink-0 items-center justify-center rounded-lg bg-ink/5 px-1.5 text-xs font-black text-ink">
          {kind.symbol}
        </span>
        <span className="min-w-0 flex-1 text-sm font-extrabold text-ink">{kind.name}</span>
        <span className={cx('shrink-0 text-[11px] font-extrabold tabular-nums', present ? 'text-brand-600' : 'text-ink/35')}>
          {present ? `${kind.count}か所` : 'この長文になし'}
        </span>
        <span className="text-xs font-black text-brand-400 transition-transform group-open:rotate-90" aria-hidden="true">›</span>
      </summary>
      <div className="space-y-2.5 border-t border-brand-100 px-3 pb-3 pt-2.5 text-xs font-bold leading-relaxed text-ink/70">
        <p>{kind.means}</p>
        <p><span className="text-brand-600">{'見分ける手がかり：'}</span>{kind.words}</p>
        <div>
          <div className="text-brand-600">{'判断のしかた'}</div>
          <ol className="mt-1 space-y-1">
            {kind.judge.map((line, index) => (
              <li key={line} className="flex gap-2">
                <span className="font-black text-brand-500">{index + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <p><span className="text-brand-600">{'④文型では：'}</span>{kind.svoc}</p>
        <InstructorNote text={MARK_INSTRUCTOR_NOTES[kind.id]} compact />
        {present && (
          <div className="rounded-lg bg-brand-50/70 px-2.5 py-2" data-mark-guide-example={kind.example.index}>
            <div className="text-[11px] font-extrabold text-ink/45">
              {`この長文の例（第${kind.example.paragraph}段落）`}
            </div>
            {kind.example.prev && (
              <div className="mb-1.5 border-l-2 border-ink/15 pl-2" data-mark-guide-prev>
                <div className="text-[10px] font-extrabold text-ink/40">{'前の文'}</div>
                <p className="text-[12px] font-bold leading-relaxed text-ink/55" lang="en">{kind.example.prev.en}</p>
                {kind.example.prev.ja && <p className="text-[11px] font-bold leading-relaxed text-ink/45">{kind.example.prev.ja}</p>}
              </div>
            )}
            <MarkedExample kind={kind.id} symbol={kind.symbol} words={kind.example.words} />
            {kind.example.ja && <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/55">{kind.example.ja}</p>}
            {kind.example.note && (
              <p className="mt-1.5 rounded-md bg-white px-2 py-1.5 text-[11px] font-extrabold leading-relaxed text-brand-700" data-mark-guide-note>
                {kind.example.note}
              </p>
            )}
          </div>
        )}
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
  const keyCount = guide.paragraphs.filter((item) => item.sentence).length
  return (
    <Card className={cx('p-4', className)} data-prep-mark-guide={contextId ?? ''}>
      <div className="text-xs font-extrabold text-ink/45">{'④文型で使う'}</div>
      <h2 className="mt-0.5 font-display text-lg font-extrabold text-ink">{'記号の見方と読み方'}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
        {'④文型では、接続語に記号、指示語に二重下線、筆者の主張に波線、段落のトピックセンテンス（中心文）に赤を付けます。'}
        {'記号を手がかりに、どこを速く読み、どこで止まるかを決めます。'}
      </p>

      <section className="mt-4" data-mark-guide-steps>
        <h3 className="text-sm font-extrabold text-ink">{'記号とルールで読む手順'}</h3>
        <ol className="mt-2 space-y-2">
          {MARK_READING_STEPS.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-brand-50 px-3 py-2.5" data-mark-guide-step={index + 1}>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold leading-relaxed text-ink">{step.title}</div>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/60">{step.text}</p>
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
        <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{TOPIC_SENTENCE_GUIDE.text}</p>
        <div className="mt-2 text-xs font-extrabold text-brand-600">{'見つける手がかり'}</div>
        <ul className="mt-1 space-y-0.5">
          {TOPIC_SENTENCE_GUIDE.clues.map((clue) => (
            <li key={clue} className="text-xs font-bold leading-relaxed text-ink/65">{`・${clue}`}</li>
          ))}
        </ul>
        <p className="mt-1.5 text-[11px] font-bold leading-relaxed text-ink/50">{TOPIC_SENTENCE_GUIDE.note}</p>

        {guide.whole ? (
          <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-bold leading-relaxed text-ink/65" data-mark-guide-whole>
            {`この長文は${guide.whole}ため、赤（トピックセンテンス）は付きません。`}
            {guide.wholeAdvice}
          </p>
        ) : guide.paragraphs.length > 0 && (
          <div className="mt-2.5" data-mark-guide-paragraphs={keyCount}>
            <div className="text-xs font-extrabold text-brand-600">{`この長文のトピックセンテンス（全${guide.paragraphs.length}段落のうち${keyCount}段落）`}</div>
            <ol className="mt-1.5 space-y-2">
              {guide.paragraphs.map((item) => (
                <li key={item.paragraph} className="rounded-lg border border-slate-100 px-2.5 py-2" data-mark-guide-paragraph={item.paragraph}>
                  <div className="text-[11px] font-extrabold text-ink/45">{`第${item.paragraph}段落`}</div>
                  {item.sentence ? (
                    <>
                      <MarkedExample kind="key" symbol="赤" words={item.sentence.words} />
                      {item.sentence.ja && <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/55">{item.sentence.ja}</p>}
                    </>
                  ) : (
                    <p className="text-xs font-bold leading-relaxed text-ink/55">{`${item.reason}。`}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="mt-4" data-mark-guide-kinds>
        <h3 className="text-sm font-extrabold text-ink">{'記号ごとの判断のしかた'}</h3>
        <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">
          {'押すと、記号の意味・判断のしかた・④での見え方と、この長文の例が開きます。'}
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
          {'④文型で記号を見る'} <ArrowRight size={16} />
        </button>
      )}
    </Card>
  )
}

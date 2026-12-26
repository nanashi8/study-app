import { cx } from './ui.jsx'
import { MarkText } from './MarkFigure.jsx'
import { FigureMarkSample, LogicBadge } from './GendaiFigureMarks.jsx'
import { GENDAI_FIGURE_MARKS } from '../data/gendai/rule-figures.js'
import { GENDAI_BEFORE_READING, GENDAI_BLOCK_GUIDES, GENDAI_QUESTION_GUIDE, GENDAI_TYPE_GUIDES } from '../data/gendai/key-points.js'
import { GENDAI_QUESTION_USES } from '../data/gendai/question-marks.js'
import { GENDAI_KINDS, GENDAI_RULES_BY_ID } from '../data/gendai/index.js'
import { gendaiGistOf, gendaiLogicFor } from '../lib/gendaiLogic.js'
import { GENDAI_STRUCTURE_READINGS } from '../data/gendai/structure-readings.js'
import { GendaiRuleCard } from './GendaiRuleCard.jsx'

// 現代文の読解の要点・①準備・③構造の部品（requests/2026-12-18-gendai-reading-structure.json、2026-12-26-gendai-plain-text-structure.json）。
// 利用者「現代文についても、読解のルールと図形を駆使した読解方法を、英語長文のコンテンツのような構成で作りなさい」。

/** 記号と論理の印の見方（全14種類）。ids を渡すとその印だけ。 */
export function GendaiMarkGuide({ ids = Object.keys(GENDAI_FIGURE_MARKS), title = 'マークの見方' }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-mark-guide={ids.length}>
      <h2 className="font-display text-base font-extrabold text-ink">{title}</h2>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
        {'どのマークも③構造の本文に書きこんであり、論理のマークは③構造の図にも出ます。どの文にも同じマークが付くので、マークだけを追っても文章の骨組みがたどれます。'}
      </p>
      <dl className="mt-3 space-y-2.5">
        {ids.map((id) => {
          const mark = GENDAI_FIGURE_MARKS[id]
          return (
            <div key={id} className="flex gap-3" data-gendai-mark-guide-item={id}>
              <dt className="flex w-24 shrink-0 items-start justify-center pt-0.5"><FigureMarkSample id={id} /></dt>
              <dd className="min-w-0">
                <p className="text-sm font-extrabold text-ink">{mark.label}<span className="ml-1.5 text-[10px] font-bold text-ink/40">{mark.where}</span></p>
                <p className="text-xs font-bold leading-relaxed text-ink/65">{mark.note}</p>
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

/** ◇の付く問いの読み方：3種類の見分け方と読み方、設問での使い方、◇の付かない「か」。 */
export function GendaiQuestionGuide() {
  const guide = GENDAI_QUESTION_GUIDE
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-question-guide={guide.kinds.length}>
      <h2 className="font-display text-base font-extrabold text-ink"><MarkText>{guide.title}</MarkText></h2>
      <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink/75"><MarkText>{guide.lead}</MarkText></p>
      <ol className="mt-3 space-y-2.5">
        {guide.kinds.map((kind, index) => (
          <li key={kind.id} className="rounded-xl bg-indigo-50 px-3 py-2.5 ring-1 ring-indigo-100" data-gendai-question-guide-kind={kind.id}>
            <h3 className="text-sm font-extrabold text-indigo-700">{`${index + 1}. ${GENDAI_QUESTION_USES[kind.id]}`}</h3>
            <p className="mt-1.5 rounded-lg bg-white px-2.5 py-2 text-sm font-bold leading-relaxed text-ink"><MarkText>{kind.example}</MarkText></p>
            <dl className="mt-2 space-y-1.5 text-sm font-bold leading-relaxed text-ink/75">
              <div><dt className="text-[11px] font-black text-indigo-700">{'見分け方'}</dt><dd>{kind.find}</dd></div>
              <div><dt className="text-[11px] font-black text-indigo-700">{'読み方'}</dt><dd>{kind.read}</dd></div>
            </dl>
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold leading-relaxed text-sky-900">
        <span className="font-black">{'設問では：'}</span>{guide.question}
      </p>
      <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55"><MarkText>{guide.except}</MarkText></p>
    </section>
  )
}

/** 文章の種類ごとの読み方の型。 */
export function GendaiTypeGuide({ kind }) {
  const guide = GENDAI_TYPE_GUIDES[kind]
  if (!guide) return null
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-type-guide={kind}>
      <h2 className="font-display text-base font-extrabold text-ink">{guide.title}</h2>
      <ol className="mt-2 space-y-1.5">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex gap-2 text-sm font-bold leading-relaxed text-ink/75">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-700 text-[11px] font-black text-white">{index + 1}</span>
            <span className="min-w-0"><MarkText>{step}</MarkText></span>
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold leading-relaxed text-sky-900" data-gendai-block-guide>
        <span className="font-black">{'段落のまとまりの分け方：'}</span>{GENDAI_BLOCK_GUIDES[kind]}
      </p>
    </section>
  )
}

/**
 * 読む前の道具（読解の要点のページと①準備で同じ中身）。本文の中身（主張・結末・答え・本文の文）は出さない。
 * onOpenRules … 読み方のルールの一覧を開く
 */
export function GendaiPrepGuide({ passage, onOpenRules }) {
  const ruleIds = [...new Set((passage?.lessons ?? []).map((lesson) => lesson.rule))]
  return (
    <div className="space-y-3" data-gendai-prep-guide={passage?.id}>
      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-before-reading>
        <h2 className="text-xs font-extrabold text-indigo-700">{'読む前に決めること'}</h2>
        <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink"><MarkText>{GENDAI_BEFORE_READING[passage.id]}</MarkText></p>
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55">
          {'マークを書きこんだ本文と読み取り方は③構造、答えの根拠は④問題で答えたあとに確かめます。'}
        </p>
      </section>
      <GendaiTypeGuide kind={passage.kind} />
      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-prep-rules={ruleIds.length}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-ink/45">{'この本文の問題で使う'}</div>
            <h2 className="mt-0.5 font-display text-lg font-extrabold text-ink">{`読解ルール ${ruleIds.length}件`}</h2>
          </div>
          {onOpenRules && (
            <button type="button" onClick={onOpenRules} className="shrink-0 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700" data-gendai-prep-open-rules>
              {'ルールの一覧'}
            </button>
          )}
        </div>
        <div className="mt-3 space-y-2">
          {ruleIds.map((id) => (
            <GendaiRuleCard key={id} rule={GENDAI_RULES_BY_ID[id]} compact />
          ))}
        </div>
      </section>
      <GendaiMarkGuide />
      <GendaiQuestionGuide />
    </div>
  )
}

// 本文の語句を、③構造の図に出す（空欄の答えは出さない。図の語句は台帳で空欄にかからないことを確かめてある）。
function Phrase({ member, mark = member.mark }) {
  return (
    <span className="inline-flex max-w-full items-baseline gap-1" data-gendai-structure-phrase={member.sentence}>
      <LogicBadge mark={mark} />
      <span className="min-w-0 text-sm font-bold leading-relaxed text-ink/85">{member.text}</span>
      <span className="shrink-0 text-[9px] font-black text-ink/30">{`第${member.sentence}文`}</span>
    </span>
  )
}

// まとまりの中の印を、種類ごとの図にする。
function LinkFigure({ link }) {
  const by = (mark) => link.members.filter((member) => member.mark === mark)
  if (link.kind === 'contrast') {
    const a = by('A')
    const b = by('B')
    return (
      <div className="grid gap-1.5" data-gendai-structure-figure="contrast">
        {[['A', a], ['B', b]].map(([mark, list]) => list.length > 0 && (
          <div key={mark} className={cx('rounded-lg px-2 py-1.5 ring-1', mark === 'A' ? 'bg-sky-50 ring-sky-100' : 'bg-orange-50 ring-orange-100')}>
            <ul className="space-y-1">{list.map((member) => <li key={`${member.sentence}-${member.start}`}><Phrase member={member} /></li>)}</ul>
          </div>
        ))}
        {a.length > 0 && b.length > 0 && <p className="text-center text-[10px] font-black text-ink/40">{'A ⇔ B（比べられている二つ）'}</p>}
      </div>
    )
  }
  if (link.kind === 'restate') {
    return (
      <ul className="space-y-1 rounded-lg bg-emerald-50 px-2 py-1.5 ring-1 ring-emerald-100" data-gendai-structure-figure="restate">
        {link.members.map((member, index) => (
          <li key={`${member.sentence}-${member.start}`} className="flex items-baseline gap-1">
            {index > 0 && <span className="text-xs font-black text-emerald-600">＝</span>}
            <Phrase member={member} />
          </li>
        ))}
      </ul>
    )
  }
  if (link.kind === 'evidence') {
    return (
      <ul className="space-y-1 rounded-lg bg-amber-50 px-2 py-1.5 ring-1 ring-amber-100" data-gendai-structure-figure="evidence">
        {link.members.map((member) => <li key={`${member.sentence}-${member.start}`}><Phrase member={member} /></li>)}
      </ul>
    )
  }
  // 具体と抽象・因果は、左の語句から右の語句への矢印。
  const [from, to] = link.kind === 'abstract' ? ['具', '抽'] : ['因', '果']
  return (
    <div className={cx('rounded-lg px-2 py-1.5 ring-1', link.kind === 'abstract' ? 'bg-violet-50 ring-violet-100' : 'bg-teal-50 ring-teal-100')} data-gendai-structure-figure={link.kind}>
      <ul className="space-y-1">{by(from).map((member) => <li key={`${member.sentence}-${member.start}`}><Phrase member={member} /></li>)}</ul>
      <p className="py-0.5 pl-1 text-sm font-black text-ink/35" aria-hidden="true">{'↓'}</p>
      <ul className="space-y-1">{by(to).map((member) => <li key={`${member.sentence}-${member.start}`}><Phrase member={member} /></li>)}</ul>
    </div>
  )
}

// 本文の文を、空欄を【X】のままで出す。
function maskedSentence(passage, number) {
  let text = passage.sentences[number - 1]?.text ?? ''
  for (const blank of passage.blanks ?? []) {
    if (blank.sentence === number - 1) text = text.replace(blank.text, `【 ${blank.id} 】`)
  }
  return text
}

const LINK_KIND_ORDER = Object.freeze(['contrast', 'restate', 'abstract', 'cause', 'evidence'])
const LINK_KIND_TITLES = Object.freeze({ contrast: '対比', restate: '言い換え', abstract: '具体 → 抽象', cause: '原因 → 結果', evidence: '気持ちの根拠（本文の表現）' })

// 最後に、まとまりをつないで主張（小説は変化）にたどり着く順の見出し。
const CLAIM_TITLES = Object.freeze({
  criticism: '筆者の主張の捉え方',
  practical: '目的と求めていることの捉え方',
  essay: '体験から筆者の考えを捉える',
  novel: '登場人物の変化の捉え方',
})

// まとまりの読み取り方：使うルール、本文のどこを見てどう読むか、そこから読み取れること
// （src/data/gendai/structure-readings.js。requests/2026-12-26-gendai-plain-text-structure.json）。
function BlockReading({ reading }) {
  return (
    <div className="space-y-2 rounded-xl bg-indigo-50 px-3 py-2.5 ring-1 ring-indigo-100" data-gendai-block-reading={reading.rule}>
      <p className="text-xs font-extrabold leading-relaxed text-indigo-700">{`ルール：${GENDAI_RULES_BY_ID[reading.rule].title}`}</p>
      <p className="text-sm font-bold leading-relaxed text-ink/75"><MarkText>{reading.how}</MarkText></p>
      <p className="rounded-lg bg-white px-2.5 py-2 text-sm font-bold leading-relaxed text-ink" data-gendai-block-reading-get>
        <span className="mr-1 text-[11px] font-black text-indigo-700">{'読み取れること'}</span>
        <MarkText>{reading.get}</MarkText>
      </p>
    </div>
  )
}

/**
 * ③構造：段落のまとまりごとに、マークを書きこんだ本文・読み取り方・図を並べ、最後に主張のつかみ方と要旨。
 * renderText(from, to) … 第from〜to段落の、マークを書きこんだ本文（GendaiLesson が描く）
 * boxRef … 接続語の図形を重ねる箱（全部の本文を1つの箱に入れ、図形の層を最後に置く）
 * textClassName … マークを隠すクラス。本文と図形の層だけに付け、読み取り方と図の中の見本は隠さない
 */
export function GendaiStructure({ passage, renderText, boxRef, textClassName }) {
  const logic = gendaiLogicFor(passage)
  const readings = GENDAI_STRUCTURE_READINGS[passage.id]
  const gist = gendaiGistOf(passage)
  if (!logic) return null
  const literary = passage.kind === 'novel' || passage.kind === 'essay'
  return (
    <div className="space-y-3" data-gendai-structure={passage.id}>
      <p className="px-1 text-xs font-bold leading-relaxed text-ink/55">
        {literary
          ? '場面・まとまりごとに、マークを書きこんだ本文、読み取り方、図の順に並べました。気持ちは、動・言・景・情の表現から言えることだけを読み取ります。'
          : '段落のまとまりごとに、マークを書きこんだ本文、読み取り方、図の順に並べました。最後に、まとまりをつないで主張を捉えます。'}
      </p>
      <div ref={boxRef} className="relative space-y-3" data-gendai-passage-text>
      {logic.blocks.map((block, blockIndex) => {
        const [from, to] = block.range
        const byKind = LINK_KIND_ORDER.flatMap((kind) => block.links.filter((link) => link.kind === kind))
        return (
          <section key={blockIndex} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-structure-block={`${from}-${to}`} data-gendai-structure-role={block.role}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-700 px-2 py-0.5 text-[11px] font-black text-white">
                {from === to ? `第${from}段落` : `第${from}〜${to}段落`}
              </span>
              <h3 className="font-display text-base font-extrabold text-ink">{block.label}</h3>
            </div>
            {/* 本文は画面の幅いっぱいに近く並べる（カードの内側の余白から張り出す。requests/2026-12-10-gendai-passage-width.json）。 */}
            <div className={cx('gd-passage-lines -mx-2 mt-2 space-y-5 text-justify text-base text-ink', textClassName)} data-gendai-marked-text>
              {renderText(from, to)}
            </div>
            <div className="mt-3" data-gendai-structure-notes>
              <BlockReading reading={readings.blocks[blockIndex]} />
            {block.centers.length > 0 && (
              <div className="mt-2 space-y-1" data-gendai-structure-centers={block.centers.length}>
                {block.centers.map((number) => (
                  <p key={number} className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-sm font-bold leading-relaxed text-ink/85">
                    <span className="mr-1 text-[10px] font-black text-rose-700">{`中心文・第${number}文`}</span>
                    {maskedSentence(passage, number)}
                  </p>
                ))}
              </div>
            )}
            {byKind.length > 0 && (
              <div className="mt-2 space-y-2">
                {/* 見出しは種類ごとに1回（同じ見出しを並べない）。心情の根拠は、まとまりの中の表現を1つの一覧にまとめる。 */}
                {LINK_KIND_ORDER.filter((kind) => byKind.some((link) => link.kind === kind)).map((kind) => {
                  const links = byKind.filter((link) => link.kind === kind)
                  const shown = kind === 'evidence'
                    ? [{ ...links[0], members: links.flatMap((link) => link.members).sort((a, b) => a.sentence - b.sentence || a.start - b.start) }]
                    : links
                  return (
                    <div key={kind} className="space-y-1.5" data-gendai-structure-link={kind}>
                      <p className="text-[11px] font-black text-ink/50">{LINK_KIND_TITLES[kind]}</p>
                      {shown.map((link) => <LinkFigure key={link.index} link={link} />)}
                    </div>
                  )
                })}
              </div>
            )}
            {byKind.length === 0 && (
              <p className="mt-2 text-xs font-bold leading-relaxed text-ink/50" data-gendai-structure-plain>
                {Object.entries(logic.plain).filter(([number]) => Number(number) >= from && Number(number) <= to).map(([, reason]) => reason).join(' ')}
              </p>
            )}
            </div>
          </section>
        )
      })}
        {/* 図形を重ねる層（最後に置き、space-y の間かくを先頭のまとまりに入れない） */}
        <span className={cx('pointer-events-none absolute inset-0', textClassName)} aria-hidden="true" data-dm-overlay="" />
      </div>
      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-claim-steps={readings.claim.length}>
        <h3 className="font-display text-base font-extrabold text-ink">{CLAIM_TITLES[passage.kind]}</h3>
        <ol className="mt-2 space-y-2.5">
          {readings.claim.map((step, index) => (
            <li key={step.text} className="flex gap-2">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-700 text-[11px] font-black text-white">{index + 1}</span>
              <span className="min-w-0">
                <span className="block text-xs font-extrabold leading-relaxed text-indigo-700">{GENDAI_RULES_BY_ID[step.rule].title}</span>
                <span className="block text-sm font-bold leading-relaxed text-ink/80"><MarkText>{step.text}</MarkText></span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      {gist && (
        <section className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200" data-gendai-gist={passage.id}>
          <h3 className="font-display text-base font-extrabold text-amber-900">{gist.label}</h3>
          <p className="mt-1 text-sm font-bold leading-relaxed text-ink/85">{gist.text}</p>
          <p className="mt-2 text-[11px] font-bold leading-relaxed text-ink/50">{`${GENDAI_KINDS[passage.kind]}・本文を読み終えてから確かめる`}</p>
        </section>
      )}
    </div>
  )
}

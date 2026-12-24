import { sentenceSize } from '../lib/englishText.js'
import { useState } from 'react'
import { getLevel } from '../data/levels.js'
import { getWord } from '../data/vocab.js'
import { ArrowRight } from './Icons.jsx'
import { isAmbiguousSpeechText } from '../lib/speechGuard.js'
import { phraseSpeechText } from '../lib/phrase-speech.js'
import { FORM_POS_LABELS } from '../lib/wordRelations.js'
import { ExplainedText } from './ExplainedText.jsx'
import { OriginNote } from './LookalikeOrigins.jsx'
import { PhraseDetailSheet } from './PhraseDetailSheet.jsx'
import { SpeakButton } from './SpeakButton.jsx'
import { UsageGuideLink } from './UsageGuideLink.jsx'
import { Chip, cx } from './ui.jsx'

// 単語カードの裏と辞書ページで使う、その語と組にして押さえたい語の表示部品。
// どの語を出すかは lib/wordRelations.js が決め、ここは並べ方だけを持つ。

const toId = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')

const TONES = {
  syn: { title: 'text-brand-500', row: 'divide-brand-50' },
  ant: { title: 'text-rose-500', row: 'divide-rose-50' },
  der: { title: 'text-emerald-600', row: 'divide-emerald-50' },
  form: { title: 'text-emerald-600', row: 'divide-emerald-50' },
}

// 行に並べる語を、辞書の見出し語（あれば）とそろえる。
// items は類義語・反対語・派生語欄の {w,m,id?} か、辞書の語そのもの（ほかの品詞の形）。
// id があるのは同じつづりの別の語を指す項目で、つづりで引くと元の語へ飛んでしまうもの。
function toRows(items) {
  return items.map((item) => {
    // 辞書に見出しのない形は、発音記号と意味だけを持つ（タップ先の辞書ページはない）。
    if (item.extra) {
      return { text: item.word, meaning: item.meaning, entry: null, phonetic: item.phonetic, pos: item.pos, note: item.formNote ?? '', usage: item.usageNote ?? '' }
    }
    if (item.word && item.pos) {
      return { text: item.word, meaning: item.meaning, entry: item, pos: item.pos, note: item.formNote ?? '', usage: item.usageNote ?? '' }
    }
    const entry = getWord(item.id ?? toId(item.w)) ?? null
    return { text: item.w, meaning: item.m || entry?.meaning || '', entry, pos: null, note: '', usage: item.usageNote ?? '' }
  })
}

// 関連語どうしの使い分け（word-usage-notes.js・word-relation-notes.js）。行の下に参考として出す。
// 難しい語には意味の欄と同じく（よみ）を添える。
function UsageNote({ text }) {
  if (!text) return null
  return (
    <p className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-bold leading-relaxed text-amber-900/85 ring-1 ring-amber-100" data-word-usage-note>
      <span className="mr-1 font-extrabold text-amber-700">使い分け</span>
      <ExplainedText>{text}</ExplainedText>
    </p>
  )
}

// 発音ボタン。使い方で発音が変わる語はボタンを出さない（SpeakButton）ので、同じ幅の空きで語の頭をそろえる。
function RowSpeakButton({ text, title = '単語' }) {
  return isAmbiguousSpeechText(text)
    ? <span className="h-8 w-8 shrink-0" aria-hidden="true" />
    : <SpeakButton text={text} size="sm" title={title} />
}

/**
 * 組にして押さえたい語の一覧。1行に発音ボタン・語・発音記号・意味・習う級を並べ、辞書にある語はタップでその語へ。
 * 発音ボタンは一覧ごとにまとまり（data-speech-group）、再生パネルの前後で同じ一覧の語へ移れる。
 */
export function RelatedWordList({ items, tone = 'syn', onWord, showPhonetic = true }) {
  const rows = toRows(items)
  const divide = (TONES[tone] ?? TONES.syn).row
  return (
    <ul className={cx('divide-y', divide)} data-speech-group>
      {rows.map((row, index) => {
        const level = row.entry ? getLevel(row.entry.level) : null
        const canOpen = Boolean(row.entry && onWord)
        const body = (
          <>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                {row.pos && (
                  <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-100">
                    {FORM_POS_LABELS[row.pos]}
                  </span>
                )}
                <span className="font-display text-base font-extrabold tracking-wide text-ink">{row.text}</span>
                {showPhonetic && (row.phonetic ?? row.entry?.phonetic) && (
                  <span className="text-xs font-bold text-ink/40">{row.phonetic ?? row.entry.phonetic}</span>
                )}
                {level && <Chip color={level.color}>{level.label}</Chip>}
              </div>
            </div>
            {canOpen && <ArrowRight size={14} className="shrink-0 text-ink/30" />}
          </>
        )
        // 意味と解説は行のボタンの外に置く（中の英単語もリンクなので、ボタンの中に入れない）。
        // 相手が見ている語と同じ使い分けカードに入っていれば、そのカードへ移るボタンも添える。
        const notes = (
          <div className="pl-10">
            {row.meaning && (
              <p className="text-xs font-bold leading-relaxed text-ink/55"><ExplainedText>{row.meaning}</ExplainedText></p>
            )}
            {/* 意味が広がった・ずれた形は、もとの語の意味からの筋道を添える。 */}
            {row.note && (
              <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-amber-800/80" data-word-form-note><ExplainedText>{row.note}</ExplainedText></p>
            )}
            <UsageNote text={row.usage} />
            <UsageGuideLink text={row.text} wordId={row.entry?.id ?? null} />
          </div>
        )
        return (
          <li key={`${row.text}-${index}`} className="py-1.5">
            <div className="flex items-center gap-2">
              <RowSpeakButton text={row.text} />
              {canOpen ? (
                <button
                  type="button"
                  onClick={() => onWord(row.entry.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left active:opacity-70"
                >
                  {body}
                </button>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2">{body}</div>
              )}
            </div>
            {notes}
          </li>
        )
      })}
    </ul>
  )
}

function SectionTitle({ className, children }) {
  return <div className={cx('mb-1.5 text-xs font-extrabold tracking-wide', className)}>{children}</div>
}

/**
 * 同じ語から来た語。品詞がちがう形（decide なら decision・decisive・decisively）と、
 * 同じ品詞の派生語（music なら musician、decision なら decisiveness）を分けて並べる。
 */
export function WordFormSection({ items, sameItems = [], onWord, showPhonetic, ownNote = '' }) {
  if (!items.length && !sameItems.length) return null
  return (
    <div data-word-forms>
      {/* この語自身が、もとの語から意味の離れた語のとき。並ぶ形はもとの語のものなので、つながりを先に示す。 */}
      {ownNote && (
        <p className="mb-1 text-[11px] font-bold leading-relaxed text-amber-800/80" data-word-form-own-note><ExplainedText>{ownNote}</ExplainedText></p>
      )}
      {items.length > 0 && (
        <>
          <SectionTitle className={TONES.form.title}>ほかの品詞の形</SectionTitle>
          <RelatedWordList items={items} tone="form" onWord={onWord} showPhonetic={showPhonetic} />
        </>
      )}
      {sameItems.length > 0 && (
        <div className={items.length ? 'mt-3' : ''} data-word-same-forms>
          <SectionTitle className={TONES.form.title}>同じ品詞の派生語</SectionTitle>
          <RelatedWordList items={sameItems} tone="form" onWord={onWord} showPhonetic={showPhonetic} />
        </div>
      )}
    </div>
  )
}

/** 意味が同じ・近い語。 */
export function SynonymSection({ items, onWord, showPhonetic }) {
  if (!items.length) return null
  return (
    <div data-word-synonyms>
      <SectionTitle className={TONES.syn.title}>意味が同じ・近い語</SectionTitle>
      <RelatedWordList items={items} tone="syn" onWord={onWord} showPhonetic={showPhonetic} />
    </div>
  )
}

/** 使い分けに注意する語（ほかの欄に出ない使い分けの相手）。 */
export function UsagePartnerSection({ items, onWord, showPhonetic }) {
  if (!items.length) return null
  return (
    <div data-word-usage-partners>
      <SectionTitle className="text-amber-700">使い分けに注意する語</SectionTitle>
      <RelatedWordList items={items} tone="syn" onWord={onWord} showPhonetic={showPhonetic} />
    </div>
  )
}

/** 意味が反対の語と、対になる語（反意語欄）。 */
export function AntonymSection({ items, onWord, showPhonetic }) {
  if (!items.length) return null
  return (
    <div data-word-antonyms>
      <SectionTitle className={TONES.ant.title}>意味が反対・対照の語</SectionTitle>
      <RelatedWordList items={items} tone="ant" onWord={onWord} showPhonetic={showPhonetic} />
    </div>
  )
}

/** 派生語（自作単語に自分で書いた派生語・ほかの品詞の形）。辞書ページの派生語欄と同じ並べ方。 */
export function CustomDerivativeSection({ items, onWord, showPhonetic }) {
  if (!items?.length) return null
  return (
    <div data-custom-word-derivatives>
      <SectionTitle className={TONES.der.title}>派生語・ほかの品詞の形</SectionTitle>
      <RelatedWordList items={items} tone="der" onWord={onWord} showPhonetic={showPhonetic} />
    </div>
  )
}

/**
 * 自作単語（英単語のカード）に自分で書いた熟語・構文。熟語ごとに発音ボタンと意味を並べる。
 * 辞書に同じつづりの語があると辞書の熟語・構文も出るので、見出しで分ける。
 */
export function CustomPhraseSection({ word }) {
  const phrases = word?.customPhrases ?? []
  if (!phrases.length) return null
  return (
    <div data-custom-word-phrases>
      <PhraseListHeading label="カードに書いた熟語・構文" count={phrases.length} />
      <ul className="mt-2 space-y-1.5" data-speech-group>
        {phrases.map((phrase) => (
          <li key={phrase.phrase} className="flex items-start gap-2">
            <RowSpeakButton text={phraseSpeechText({ phrase: phrase.phrase })} title="熟語" />
            <div className="min-w-0 flex-1">
              <p className={cx('font-display font-extrabold leading-snug text-ink', sentenceSize(phrase.phrase, 'text-sm'))} data-explain-exempt="熟語の見出し">{phrase.phrase}</p>
              {phrase.meaning && <p className="text-xs font-bold leading-relaxed text-ink/55"><ExplainedText>{phrase.meaning}</ExplainedText></p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 1語と同じ意味で言いかえられる熟語。熟語ごとに発音ボタンと、1語との使い分けをつける。 */
export function IdiomEquivalentSection({ phrases, navigateTo = null, returnTo = null }) {
  if (!phrases.length) return null
  return (
    <div data-word-idiom-equivalents>
      <SectionTitle className="text-sky-700">同じ意味の熟語</SectionTitle>
      <PhraseCardList phrases={phrases} navigateTo={navigateTo} returnTo={returnTo} className="space-y-2" />
    </div>
  )
}

/**
 * 熟語・構文のカードの並び。1枚に発音ボタン・種類・見出し・級・意味（と使い分けの説明）を出し、押すと
 * 熟語・構文の一覧と同じ詳細（PhraseDetailSheet）を開く。構文は見出しの記号でなく例文を読む。
 * 意味の解説の中の語もリンクなので、押す所（見出しの行）の外に置く。
 */
export function PhraseCardList({ phrases, navigateTo = null, returnTo = null, className = 'mt-2 space-y-2' }) {
  const [detail, setDetail] = useState(null)
  return (
    <>
      <ul className={className} data-speech-group>
        {phrases.map((phrase) => {
          const kindLabel = phrase.kind === 'syntax' ? '構文' : '熟語'
          const level = getLevel(phrase.level)
          return (
            <li
              key={phrase.id}
              // 意味の中の単語リンクと発音ボタンのほかは、カードのどこを押しても詳細を開く。
              onClick={(event) => {
                if (event.target.closest('a, button')) return
                setDetail(phrase)
              }}
              className="flex cursor-pointer items-start gap-2 rounded-xl bg-white px-2.5 py-2 ring-1 ring-sky-100 active:bg-sky-50"
              data-word-phrase-card={phrase.id}
            >
              <RowSpeakButton text={phraseSpeechText(phrase)} title={kindLabel} />
              <div className="min-w-0 flex-1">
                {/* 1段目に級と種類、2段目に見出し、3段目に意味。 */}
                <button
                  type="button"
                  onClick={() => setDetail(phrase)}
                  aria-label={`${phrase.phrase}の説明を見る`}
                  className="block w-full text-left"
                >
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span data-word-phrase-level={phrase.level}>
                      <Chip color={level.color}>英検{level.label}</Chip>
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                      style={{ backgroundColor: phrase.kind === 'syntax' ? '#8b5cf6' : '#0ea5e9' }}
                    >
                      {kindLabel}
                    </span>
                  </span>
                  <span className={cx('mt-1 block font-display font-extrabold leading-snug text-ink', sentenceSize(phrase.phrase, 'text-sm'))} data-explain-exempt="熟語の見出し">
                    {phrase.phrase}
                  </span>
                </button>
                <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55"><ExplainedText>{phrase.meaning}</ExplainedText></p>
                <UsageNote text={phrase.usageNote} />
                <UsageGuideLink phraseId={phrase.id} />
              </div>
            </li>
          )
        })}
      </ul>
      <PhraseDetailSheet
        phrase={detail}
        onClose={() => setDetail(null)}
        navigateTo={navigateTo}
        returnTo={returnTo}
      />
    </>
  )
}

function PhraseListHeading({ label, count }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-xs font-extrabold text-sky-700">{label}</span>
      <span className="text-[11px] font-bold text-ink/40">
        全{count}項目
      </span>
    </div>
  )
}

/** ほかの品詞の形を使う熟語・構文。項目が多い形（being に対する be など）は畳んでおき、押すと開く。 */
function FormPhraseGroup({ group, navigateTo, returnTo }) {
  const { form, phrases, collapsed } = group
  const [open, setOpen] = useState(!collapsed)
  const label = `${form.word}（${FORM_POS_LABELS[form.pos]}）を含む熟語・構文`
  return (
    <div data-word-form-phrases={form.word}>
      {collapsed ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-baseline justify-between gap-2 text-left active:opacity-70"
        >
          <span className="text-xs font-extrabold text-sky-700">
            {open ? '▼' : '▶'} {label}
          </span>
          <span className="text-[11px] font-bold text-ink/40">
            全{phrases.length}項目
          </span>
        </button>
      ) : (
        <PhraseListHeading label={label} count={phrases.length} />
      )}
      {open && <PhraseCardList phrases={phrases} navigateTo={navigateTo} returnTo={returnTo} />}
    </div>
  )
}

/**
 * その語を含む熟語・構文を省略せず全部と、ほかの品詞の形を使う熟語・構文（decide に対する make a decision）。
 * 暗記カードの裏と辞書ページで同じ中身を出す。groups は lib/wordPhrases.js の phraseGroupsForWord。
 */
export function WordPhraseSection({ word, groups, navigateTo = null, returnTo = null }) {
  if (!groups.all.length && !groups.viaForms.length) return null
  return (
    <div className="space-y-4">
      {groups.all.length > 0 && (
        <div data-word-phrases>
          <PhraseListHeading label={`${word.word} を含む熟語・構文`} count={groups.all.length} />
          <PhraseCardList phrases={groups.all} navigateTo={navigateTo} returnTo={returnTo} />
        </div>
      )}
      {groups.viaForms.map((group) => (
        <FormPhraseGroup key={group.form.word} group={group} navigateTo={navigateTo} returnTo={returnTo} />
      ))}
    </div>
  )
}

/** つづりが似ていて間違えやすい語。いま見ている語とちがう文字に色をつける。 */
export function ConfusableSection({ word, items, onWord, showPhonetic = true }) {
  if (!items.length) return null
  return (
    <div data-word-confusables>
      <SectionTitle className="text-rose-500">混同注意（つづり）</SectionTitle>
      <p className="-mt-1 text-[11px] font-bold text-ink/45">{'色つきの文字が '}<span data-explain-kind="self">{word.word}</span>{' とちがう所'}</p>
      <ul className="divide-y divide-rose-50" data-speech-group>
        {items.map((item) => {
          const level = item.word.level ? getLevel(item.word.level) : null
          // 辞書に見出しのない語（admire に対する admiral）は、意味と発音記号だけを出す。
          const canOpen = Boolean(item.word.id && onWord)
          const body = (
            <>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-base font-extrabold tracking-wide text-ink">
                    {item.segments.map((segment, index) => (
                      <span key={index} className={segment.changed ? 'rounded-sm bg-rose-100 text-rose-600' : undefined}>
                        {segment.text}
                      </span>
                    ))}
                  </span>
                  {showPhonetic && item.word.phonetic && (
                    <span className="text-xs font-bold text-ink/40">{item.word.phonetic}</span>
                  )}
                  {level && <Chip color={level.color}>{level.label}</Chip>}
                  {item.sameSound && (
                    <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-extrabold text-violet-600 ring-1 ring-violet-100">
                      発音が同じ
                    </span>
                  )}
                </div>
              </div>
              {canOpen && <ArrowRight size={14} className="shrink-0 text-ink/30" />}
            </>
          )
          return (
            <li key={item.word.id ?? item.word.word} className="py-1">
              <div className="flex items-center gap-2">
                <RowSpeakButton text={item.word.word} />
                {canOpen ? (
                  <button
                    type="button"
                    onClick={() => onWord(item.word.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left active:opacity-70"
                  >
                    {body}
                  </button>
                ) : (
                  <div className="flex min-w-0 flex-1 items-center gap-2">{body}</div>
                )}
              </div>
              {/* 解説は行のボタンの外に置く（解説の中の語もリンクなので、ボタンの中に入れない）。 */}
              {(
                <div className="pl-10">
                  {item.word.meaning && (
                    <p className="text-xs font-bold leading-relaxed text-ink/55"><ExplainedText>{item.word.meaning}</ExplainedText></p>
                  )}
                  <UsageNote text={item.usageNote} />
                  {/* 2語の語源がつながっているか（同じ語源・遠い親戚・別の語源・はっきりしない）。 */}
                  <OriginNote origin={item.origin} rowId={item.word.id} />
                  <UsageGuideLink text={item.word.word} wordId={item.word.id ?? null} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** 日本語に定着したカタカナ語。意味がずれる語は注意書きを添える。 */
export function LoanwordHint({ hint, className }) {
  if (!hint) return null
  return (
    <div className={cx('rounded-2xl bg-amber-50 px-3 py-2.5 ring-1 ring-amber-100', className)} data-word-loanword>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-xs font-extrabold text-amber-700">カタカナ語のヒント</span>
        <span className="font-display text-base font-extrabold text-ink">{hint.kana}</span>
      </div>
      {hint.scene && <p className="mt-1 text-xs font-bold leading-relaxed text-amber-900/80" data-word-loanword-scene>{'使う場面：'}{hint.scene}</p>}
      {hint.note && <p className="mt-1 text-xs font-bold leading-relaxed text-amber-900/80"><ExplainedText>{hint.note}</ExplainedText></p>}
    </div>
  )
}

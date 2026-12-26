import { Chip } from './ui.jsx'
import {
  KOKUGO_VOCAB_DOMAIN_BY_ID,
  KOKUGO_VOCAB_LEVEL_BY_ID,
  kokugoVocabByTitle,
  kokugoVocabWrongChoices,
  splitMarkedSentence,
} from '../data/kokugo-vocab/index.js'
import { ExamReference } from './ExamReference.jsx'
import { KOKUGO_REFERENCE_IDS } from '../data/exam-references/kokugo.js'
import { expandReferenceIds } from '../lib/examReferences.js'

const REFERENCES = expandReferenceIds(KOKUGO_REFERENCE_IDS)

/** 語を選ぶときに参考にした入試〔参考：◯◯〕。 */
export const KokugoVocabReference = ({ item, className }) => <ExamReference name={REFERENCES.get(item.id)} className={className} />

// 国語の語彙の暗記カード・一覧・テストの答え合わせが同じ見せ方を使う部品。

/** 例文。〔　〕で囲んだ語に線を引く。replace を渡すと、その語の代わりに出す（漢字の書きの答えなど）。 */
export function KokugoMarkedSentence({ sentence, replace = null, className = '' }) {
  const { before, target, after } = splitMarkedSentence(sentence)
  return (
    <p className={`font-serif text-base font-bold leading-[2] text-ink ${className}`} data-kokugo-sentence>
      {before}
      {target && (
        <span className="border-b-2 border-current px-0.5 text-teal-800" data-kokugo-target>
          {replace ?? target}
        </span>
      )}
      {after}
    </p>
  )
}

/** 段と分野（ことわざは種類も）の札。 */
export function KokugoVocabChips({ item, showDomain = false }) {
  const level = KOKUGO_VOCAB_LEVEL_BY_ID[item.level]
  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[item.domain]
  return (
    <div className="flex flex-wrap items-start gap-2">
      {showDomain && domain && <Chip color={domain.color}>{domain.emoji} {domain.label}</Chip>}
      {level && <Chip color={level.color}>{level.label}</Chip>}
      {item.kindLabel && <Chip color="#64748b">{item.kindLabel}</Chip>}
    </div>
  )
}

/** 見出し。読みは見出しの下に小さく（カタカナ語は読みを持たない）。 */
export function KokugoVocabHeadword({ item, className = '' }) {
  return (
    <div className={className} data-kokugo-headword={item.id}>
      <p className="font-display text-2xl font-extrabold leading-relaxed text-ink">{item.title}</p>
      {item.yomi && <p className="mt-0.5 text-sm font-extrabold text-ink/50">{item.yomi}</p>}
    </div>
  )
}

function Box({ label, tone = 'bg-slate-50', labelTone = 'text-slate-600', children, ...props }) {
  return (
    <div className={`rounded-2xl p-4 ${tone}`} {...props}>
      <p className={`text-[10px] font-extrabold tracking-wide ${labelTone}`}>{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  )
}

function RelatedWords({ item, titles }) {
  return titles.map((title, index) => {
    const other = kokugoVocabByTitle(item.domain, title)
    return (
      <span key={title}>
        {index > 0 && '・'}
        {title}
        {other?.yomi && other.yomi !== title && <span className="text-ink/45">（{other.yomi}）</span>}
      </span>
    )
  })
}

/** 答えの面・一覧の説明。意味・例文・補足・似た意味と反対の意味・まちがえやすい語。 */
export function KokugoVocabDetail({ item }) {
  const wrong = kokugoVocabWrongChoices(item)
  const kanji = item.domain === 'kanjiWrite' || item.domain === 'kanjiRead'
  return (
    <div className="space-y-3" data-kokugo-detail={item.id}>
      <Box label="意味" tone="bg-teal-50" labelTone="text-teal-700">
        <p className="font-display text-lg font-extrabold leading-relaxed text-ink">{item.meaning}</p>
      </Box>
      <Box label="例文">
        <KokugoMarkedSentence
          sentence={item.sentence}
          replace={item.domain === 'kanjiWrite' ? item.title : null}
        />
      </Box>
      {item.note && (
        <Box label={item.kind === 'kojiseigo' ? '由来' : '補足'} tone="bg-white ring-1 ring-slate-100">
          <p className="text-sm font-bold leading-relaxed text-ink/70">{item.note}</p>
        </Box>
      )}
      {(item.synonyms?.length > 0 || item.antonyms?.length > 0) && (
        <Box label="似た意味・反対の意味" tone="bg-white ring-1 ring-slate-100">
          {item.synonyms?.length > 0 && (
            <p className="text-sm font-bold leading-relaxed text-ink/70">似た意味：<RelatedWords item={item} titles={item.synonyms} /></p>
          )}
          {item.antonyms?.length > 0 && (
            <p className="text-sm font-bold leading-relaxed text-ink/70">反対の意味：<RelatedWords item={item} titles={item.antonyms} /></p>
          )}
        </Box>
      )}
      {kanji && wrong.length > 0 && (
        <Box
          label={item.domain === 'kanjiWrite' ? '同じ読み・似た形でまちがえやすい語' : 'まちがえやすい読み'}
          tone="bg-amber-50"
          labelTone="text-amber-700"
        >
          <ul className="space-y-1">
            {wrong.map((choice) => (
              <li key={choice.text} className="text-sm font-bold leading-relaxed text-ink/70">
                <span className="font-extrabold text-ink">{choice.text}</span>：{choice.note}
              </li>
            ))}
          </ul>
        </Box>
      )}
      <KokugoVocabReference item={item} className="px-1" />
    </div>
  )
}

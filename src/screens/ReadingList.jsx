import { useStore } from '../store/useStore.js'
import { ALL_PASSAGES } from '../data/passages.js'
import { READING_LEVELS, getLevel } from '../data/levels.js'
import { READING_RULE_PHASES } from '../data/reading-rules.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Card, Chip } from '../components/ui.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { summarizeCompletionItems } from '../lib/contentProgress.js'
import { passageWordCount } from '../data/reading-study.js'
import { readingGenreFor } from '../data/reading-genres.js'
import { ReadingEntryButtons, ReadingGenreWords } from '../components/ReadingEntryParts.jsx'
import { Check, ArrowRight, Lightbulb } from '../components/Icons.jsx'

const levelOrder = Object.fromEntries(READING_LEVELS.map((l, i) => [l.id, i]))
const sorted = [...ALL_PASSAGES].sort((a, b) => {
  const levelDifference = levelOrder[a.level] - levelOrder[b.level]
  if (levelDifference !== 0) return levelDifference
  return Number(a.extended) - Number(b.extended)
})

export function ReadingListScreen() {
  const navigate = useStore((s) => s.navigate)
  const readingsDone = useStore((s) => s.readingsDone)
  const contentQuizResults = useStore((s) => s.contentQuizResults)
  const status = summarizeCompletionItems({
    items: ALL_PASSAGES,
    completedIds: readingsDone,
    quizResults: contentQuizResults,
    quizDomain: 'reading',
  })

  // 欄の data-return-row は、長文や読解ルールから戻ったときに押した欄を同じ高さへ置く目印。
  return (
    <div className="pb-6">
      <ScreenHeader
        title="長文を読む"
        subtitle={`全${ALL_PASSAGES.length}題。タイトルを押すと本文の語句の段から読めます`}
      />
      <div className="space-y-3 px-4">
        <Card className="overflow-hidden border border-brand-200" data-return-row="readingRules">
          <button
            type="button"
            onClick={() => navigate('readingRules')}
            className="w-full bg-gradient-to-br from-brand-600 to-sky-500 p-4 text-left text-white active:opacity-95"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black text-white/75">全{ALL_PASSAGES.length}題の本文で使える</p>
                <h2 className="mt-0.5 font-display text-lg font-extrabold">長文読解の30ルール</h2>
                <p className="mt-1 text-xs font-bold leading-relaxed text-white/85">
                  目印を見つけ、三つの手順で読み解き、読み違いを防ぐ練習をします
                </p>
              </div>
              <span className="mt-1 shrink-0 rounded-full bg-white/15 p-2"><ArrowRight size={19} /></span>
            </div>
            <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="読解ルールの五段階">
              {READING_RULE_PHASES.map((phase) => (
                <li key={phase.id} className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-extrabold">
                  {phase.step}. {phase.label}
                </li>
              ))}
            </ol>
          </button>
        </Card>

        <Card className="overflow-hidden" data-reading-key-points-entry data-return-row="readingKeyPoints">
          <button
            type="button"
            onClick={() => navigate('readingKeyPoints', { group: 'passage' })}
            className="flex w-full items-center gap-3 p-4 text-left active:bg-brand-50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <Lightbulb size={21} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base font-extrabold text-ink">{'読解の要点'}</span>
              <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/50">
                {'長文ごとに、文章の流れと主張・読み違えやすい文の読み方をまとめて見る'}
              </span>
            </span>
            <ArrowRight size={19} className="shrink-0 text-brand-500" />
          </button>
        </Card>

        <Card className="p-4" data-reading-status>
          <LearningStatusBars progress={status} compact units={{ learning: '本', quiz: '本' }} />
          <p className="mt-2 text-[10px] font-bold text-ink/45">読了と読解チェックの最近の結果を、全{ALL_PASSAGES.length}題でまとめて表示</p>
        </Card>

        {sorted.map((p) => {
          const level = getLevel(p.level)
          const done = readingsDone.includes(p.id)
          return (
            <Card key={p.id} className="overflow-hidden" data-return-row={p.id}>
              {/* タイトル（カードの上の部分）を押すと、本文を②語句の段で開く。下の2つのボタンは要点の確認と本文を読む。 */}
              <div
                role="button"
                tabIndex={0}
                className="flex cursor-pointer items-center gap-3 p-4 transition-colors active:bg-brand-50"
                data-reading-open={p.id}
                aria-label={`${p.titleJa}を読む`}
                onClick={() => navigate('reader', { passageId: p.id, readingView: 'words' })}
                onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                navigate('reader', { passageId: p.id, readingView: 'words' })
              }}
              >
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                  style={{ backgroundColor: `${level.color}22` }}
                >
                  {p.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-display text-base font-extrabold text-ink">{p.title}</h3>
                    <Chip className="shrink-0 whitespace-nowrap" color={level.color}>
                      {level.label}
                    </Chip>
                  </div>
                  <p className="truncate text-sm font-bold text-ink/55">{p.titleJa}</p>
                  <ReadingGenreWords genre={readingGenreFor(p.id)} words={passageWordCount(p)} />
                  <p className="mt-0.5 truncate text-[11px] font-extrabold text-brand-600">
                    {p.theme}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {p.extended && (
                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-black text-amber-800">
                        語彙強化・節送り
                      </span>
                    )}
                    {p.examTypes.map((examType) => (
                      <span key={examType} className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-black text-brand-600">
                        {examType}
                      </span>
                    ))}
                  </div>
                  {done && (
                    <div className="mt-1 flex items-center gap-0.5 text-[11px] font-bold text-emerald-600">
                      <Check size={12} /> 読了
                    </div>
                  )}
                </div>
              </div>
              <ReadingEntryButtons
                title={p.titleJa}
                onKeyPoints={() => navigate('readingKeyPoints', { passageId: p.id })}
                onRead={() => navigate('reader', { passageId: p.id, readingView: 'words' })}
              />
            </Card>
          )
        })}
      </div>
    </div>
  )
}

import { useScreenParam, useStore } from '../store/useStore.js'
import {
  LITERATURE_KIND_META,
  PUBLIC_DOMAIN_LITERATURE,
  literatureCompletionCount,
  literatureWordCount,
} from '../data/public-domain-literature.js'
import { literatureParagraphs, literatureSentences } from '../data/literature-sentences.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Card, Chip, cx } from '../components/ui.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { summarizeCompletionItems } from '../lib/contentProgress.js'
import { ArrowRight, Check, Headphones, Lightbulb } from '../components/Icons.jsx'
import { readChoice } from '../lib/screenParams.js'

const FILTERS = [
  { id: 'all', label: 'すべて' },
  { id: 'english', label: '英語' },
  { id: 'classical', label: '古典' },
  { id: 'kanbun', label: '漢文' },
]
const readKind = readChoice(FILTERS.map((item) => item.id), 'all')

export function LiteratureLibraryScreen() {
  const navigate = useStore((state) => state.navigate)
  const readingsDone = useStore((state) => state.readingsDone)
  const contentQuizResults = useStore((state) => state.contentQuizResults)
  // 絞り込みは params（入口で渡す kind と同じ所）に置き、作品から戻ったときも同じ一覧から続ける。
  const [filter, setFilter] = useScreenParam('kind', readKind)

  const works =
    filter === 'all'
      ? PUBLIC_DOMAIN_LITERATURE
      : PUBLIC_DOMAIN_LITERATURE.filter((work) => work.kind === filter)
  const done = literatureCompletionCount(readingsDone, filter === 'all' ? null : filter)
  const total = works.length
  const overallStatus = summarizeCompletionItems({
    items: PUBLIC_DOMAIN_LITERATURE,
    completedIds: readingsDone,
    quizResults: contentQuizResults,
    quizDomain: 'literature',
  })

  return (
    <div className="pb-7">
      <ScreenHeader
        title="名作に親しむ"
        subtitle="原文と訳を、まとまりごとに聴く"
        color="#0f766e"
      />

      <div className="space-y-4 px-4">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-900 p-5 text-white shadow-card">
          <div className="flex items-start gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-3xl">
              🎙️
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-200">
                Listen & understand
              </p>
              <h1 className="mt-1 font-display text-xl font-extrabold">
                一息ずつ、原文と訳を往復
              </h1>
              <p className="mt-2 text-xs font-bold leading-relaxed text-white/70">
                {'英語は英語→対応する日本語、古典は古文→現代語訳、漢文は原文を見ながら書き下し→現代語訳。'}
                {'朗読で間を置くまとまりごとに交互に読み上げます。'}
                {'本文は全文で読め、分からない文を押すと、その文の解説が開きます。'}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/10 p-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-white/75">
                <span>読了</span>
                <span>{literatureCompletionCount(readingsDone)}/{PUBLIC_DOMAIN_LITERATURE.length}作品</span>
              </div>
            </div>
            <Headphones size={22} className="text-teal-200" />
          </div>
        </section>

        <Card className="p-4" data-literature-status>
          <LearningStatusBars progress={overallStatus} compact units={{ learning: '作品', quiz: '作品' }} />
          <p className="mt-2 text-[10px] font-bold leading-relaxed text-ink/45">
            英語名作は読解チェックの結果、古典・漢文は読了状況を表示します。
          </p>
        </Card>

        <Card className="overflow-hidden" data-reading-key-points-entry data-return-row="readingKeyPoints">
          <button
            type="button"
            onClick={() => navigate('readingKeyPoints', { group: 'literature' })}
            className="flex w-full items-center gap-3 p-4 text-left active:bg-teal-50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <Lightbulb size={21} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base font-extrabold text-ink">{'英語の名作の読解の要点'}</span>
              <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/50">
                {'作品ごとに、場面の流れと要点・読み違えやすい文の読み方をまとめて見る'}
              </span>
            </span>
            <ArrowRight size={19} className="shrink-0 text-teal-600" />
          </button>
        </Card>

        <div className="grid grid-cols-4 rounded-2xl bg-teal-100 p-1">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={cx(
                'min-h-11 rounded-xl px-2 text-sm font-extrabold transition-colors',
                filter === item.id
                  ? 'bg-white text-teal-800 shadow-sm'
                  : 'text-teal-800/55',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-end justify-between px-1">
          <div>
            <h2 className="font-display text-lg font-extrabold text-ink">
              {filter === 'all' ? '収録作品' : LITERATURE_KIND_META[filter].label}
            </h2>
            <p className="text-xs font-bold text-ink/45">
              {total}作品・読了 {done}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {works.map((work) => {
            const meta = LITERATURE_KIND_META[work.kind]
            const completed = readingsDone.includes(work.id)
            return (
              <Card key={work.id} className="overflow-hidden" data-return-row={work.id}>
                <button
                  onClick={() => navigate('literatureReader', { workId: work.id })}
                  className="w-full p-4 text-left active:bg-teal-50"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                      style={{ backgroundColor: `${meta.color}18` }}
                    >
                      {work.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip color={meta.color}>{meta.shortLabel}</Chip>
                        <Chip className="bg-ink/5 text-ink/55">{work.level}</Chip>
                        {completed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600">
                            <Check size={13} /> 読了
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-base font-extrabold leading-tight text-ink">
                        {work.title}
                      </h3>
                      <p className="mt-0.5 text-sm font-bold text-ink/55">{work.titleJa}</p>
                      <p className="mt-2 text-xs font-bold leading-relaxed text-ink/45">
                        {work.blurb}
                      </p>
                    </div>
                    <ArrowRight size={20} className="mt-5 shrink-0 text-teal-600" />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/5 pt-3 text-[11px] font-extrabold text-ink/40">
                    <span>{work.authorJa}（{work.authorYears}）</span>
                    <span>{literatureParagraphs(work).length}段落・{literatureSentences(work).length}文</span>
                    {work.kind === 'english' && <span>原文 {literatureWordCount(work)}語</span>}
                  </div>
                </button>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

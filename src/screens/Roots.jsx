import { useMemo } from 'react'
import { todayIndex, useScreenParam, useStore } from '../store/useStore.js'
import { ChooserTiles, ReviewTodayRow, TodayCard, WordBookTile } from '../components/ContentTop.jsx'
import { contentReviewSummary, reviewTargetItems } from '../lib/contentReview.js'
import {
  ETYMOLOGY_PACKS,
  ETYMOLOGY_SUMMARY,
  ETYMOLOGY_WORD_STORIES,
  getWord,
} from '../data/vocab.js'
import { ETYMOLOGY_ORIGIN_FAMILIES } from '../data/etymology-origin-families.js'
import {
  ETYMOLOGY_STATUS_META,
  etymologyCardPriorityRank,
  etymologyKnowledgeStatus,
  etymologyProgress,
  etymologyWordProgress,
  filterEtymologyPacks,
  isEtymologyDue,
} from '../lib/etymologyProgress.js'
import { summarizeSrsItems } from '../lib/contentProgress.js'
import { scrollScreenToTop } from '../lib/screenScroll.js'
import { readChoice, readCount, readListView, readOpen, readText } from '../lib/screenParams.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningEntryCard } from '../components/LearningEntryCard.jsx'
import { LearningViewTabs } from '../components/LearningViewTabs.jsx'
import { NormalLearningRecordList } from '../components/NormalLearningRecordListLoader.jsx'
import { StatusDistributionBar } from '../components/LearningStatusBars.jsx'
import { Card, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, Search } from '../components/Icons.jsx'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'
import { CatalogTools } from '../components/CatalogTools.jsx'

const PAGE_SIZE = 24
const STATUSES = ['all', 'due', 'unstarted', 'learning', 'mastered']
// 系統（ラテン語系・ギリシャ語系・英語の土着語）でカードを絞る。
const FAMILIES = ['all', ...ETYMOLOGY_ORIGIN_FAMILIES.map((family) => family.id)]
const FAMILY_LABEL = {
  all: 'すべての系統',
  ...Object.fromEntries(ETYMOLOGY_ORIGIN_FAMILIES.map((family) => [family.id, family.label])),
}
const FAMILY_SHORT = {
  all: '全系統',
  ...Object.fromEntries(ETYMOLOGY_ORIGIN_FAMILIES.map((family) => [family.id, family.short])),
}
const readStatus = readChoice(STATUSES, 'all')
const readFamily = readChoice(FAMILIES, 'all')
const readVisible = readCount(PAGE_SIZE)

const statusCount = (progress, status) => {
  if (status === 'all') return progress.total
  return progress[status] ?? 0
}

const statusPresentation = (card, etymologySrs) => {
  if (isEtymologyDue(etymologySrs[card.id])) {
    return { label: '今日復習', className: 'bg-rose-50 text-rose-700' }
  }
  const status = etymologyKnowledgeStatus(etymologySrs[card.id])
  if (status === 'mastered') return { label: '覚えた', className: 'bg-emerald-50 text-emerald-700' }
  if (status === 'learning') return { label: '学習中', className: 'bg-amber-50 text-amber-700' }
  return { label: '未学習', className: 'bg-slate-100 text-slate-600' }
}

// 何度もまちがえているカード → 復習待ち → 未着手 → 学習中 → 習得。
const priorityRank = (card, etymologySrs) => etymologyCardPriorityRank(etymologySrs[card.id])

const searchText = (card) => [
  card.rootForm,
  card.rootMeaning,
  card.rootOrigin,
  card.title,
  FAMILY_LABEL[card.originFamily],
].filter(Boolean).join(' ').toLocaleLowerCase('ja')

export function RootsScreen() {
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.srs)
  const etymologySrs = useStore((state) => state.etymologySrs)
  // 絞り込み・表示・表示枚数は params に置き、カードや暗記から戻ったときも同じ見え方から続ける。
  const [status, setStatus] = useScreenParam('status', readStatus)
  const [family, setFamily] = useScreenParam('family', readFamily)
  const [view, setView] = useScreenParam('view', readListView)
  const [query, setQuery] = useScreenParam('query', readText)
  const [visible, setVisible] = useScreenParam('visible', readVisible)
  // 一覧を確認の「しぼり込み」（検索）と、学ぶ画面の「しぼり込み」（進み具合・系統）の欄の開閉。どちらも画面下部の枠から開く（2026-12-09）。
  const [filtersOpen, setFiltersOpen] = useScreenParam('filtersOpen', readOpen)
  const [scopeOpen, setScopeOpen] = useScreenParam('scopeOpen', readOpen)

  // 語源カードそのものの暗記・テスト記録。
  const progress = useMemo(
    () => etymologyProgress(ETYMOLOGY_PACKS, etymologySrs),
    [etymologySrs],
  )
  const cardStatus = useMemo(
    () => summarizeSrsItems(ETYMOLOGY_PACKS, etymologySrs),
    [etymologySrs],
  )
  // 語源カードに紐づく英単語のほうの進み具合。
  const wordProgress = useMemo(
    () => etymologyWordProgress(ETYMOLOGY_PACKS, srs),
    [srs],
  )

  const cards = useMemo(() => {
    const filtered = filterEtymologyPacks(ETYMOLOGY_PACKS, etymologySrs, { status, family })
    if (status !== 'all') return filtered
    return [...filtered].sort((left, right) => (
      priorityRank(left, etymologySrs) - priorityRank(right, etymologySrs)
      || left.title.localeCompare(right.title, 'ja')
    ))
  }, [etymologySrs, family, status])

  // 系統ごとの枚数は進み具合に関係なく出し、絞り込みの前に総量が見えるようにする。
  const familyCounts = useMemo(() => Object.fromEntries(
    FAMILIES.map((id) => [
      id,
      id === 'all'
        ? ETYMOLOGY_PACKS.length
        : ETYMOLOGY_PACKS.filter((card) => card.originFamily === id).length,
    ]),
  ), [])

  const listCards = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('ja')
    const scoped = family === 'all'
      ? ETYMOLOGY_PACKS
      : ETYMOLOGY_PACKS.filter((card) => card.originFamily === family)
    if (!needle) return scoped
    return scoped.filter((card) => searchText(card).includes(needle))
  }, [family, query])

  const cardIds = useMemo(() => cards.map((card) => card.id), [cards])
  const studyIds = useMemo(
    () => [...new Set(cards.flatMap((card) => card.studyIds))],
    [cards],
  )

  const selectStatus = (nextStatus) => {
    setStatus(nextStatus)
    setVisible(PAGE_SIZE)
  }

  const selectFamily = (nextFamily) => {
    setFamily(nextFamily)
    setVisible(PAGE_SIZE)
  }

  const returnTarget = {
    screen: 'roots',
    params: {
      status,
      ...(family === 'all' ? {} : { family }),
      ...(view === 'list' ? { view } : {}),
    },
  }
  const statusLabel = status === 'all'
    ? '語源カードの全範囲'
    : `${ETYMOLOGY_STATUS_META[status].label}の語源カード`
  const scopeLabel = family === 'all'
    ? statusLabel
    : `${FAMILY_LABEL[family]}の${status === 'all' ? '語源カード' : ETYMOLOGY_STATUS_META[status].label}`

  // 1回の数は渡さず、暗記・テストの画面が「1回の問題数」の設定で組む。
  const startStudy = (ids, title) => navigate('etymologyStudy', {
    ids,
    title,
    returnTo: returnTarget,
  })
  const startQuiz = (ids, title) => navigate('etymologyQuiz', {
    ids,
    title,
    returnTo: returnTarget,
  })
  const studyWords = () => navigate('vocabStudy', {
    source: { type: 'deck', ids: studyIds, preserveOrder: true },
    title: `${scopeLabel}に紐づく単語`,
    mode: 'study',
    returnTo: returnTarget,
  })
  const openCatalog = () => {
    scrollScreenToTop()
    setQuery('')
    setView('list')
  }
  // 今日の学習：語源カードの復習。今日の分がなければ、学んだカードを復習日が近い順に。
  const cardReview = contentReviewSummary(ETYMOLOGY_PACKS, etymologySrs, todayIndex())
  const startCardReview = () => startStudy(
    reviewTargetItems(cardReview).map((card) => card.id),
    cardReview.state === 'due' ? '語源カード・今日の復習' : '語源カード・復習日より前に練習',
  )

  const homeView = (
    <>
      {/* 今日の学習とほかの選び方は、単語画面と同じ形で上に置く。 */}
      <TodayCard data-etymology-today>
        <ReviewTodayRow
          state={cardReview.state}
          due={cardReview.dueItems.length}
          nextInDays={cardReview.nextInDays}
          unit="枚"
          onStart={startCardReview}
        />
      </TodayCard>
      <ChooserTiles data-etymology-choosers>
        <WordBookTile domain="etymology" returnTo={returnTarget} />
      </ChooserTiles>

      <section
        className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card"
        aria-labelledby="etymology-flow-heading"
        data-etymology-intro
      >
        <p className="text-xs font-extrabold text-violet-700">語根から意味をつなぐ</p>
        <h2 id="etymology-flow-heading" className="mt-1 font-display text-lg font-extrabold text-ink">
          形が分かると、意味を思い出せる
        </h2>
        <p className="mt-1 text-sm font-bold leading-relaxed text-ink/60">
          {'語根そのものを暗記・テストで覚え、そのまま関連する英単語へ広げます。'}
          {'語根でまとめられない語も、単語画面で1語ずつ成り立ちを読めます。'}
        </p>
        <ol className="mt-3 grid grid-cols-3 gap-2" aria-label="語源から単語を暗記する3ステップ">
          {[
            ['1', '形を見る'],
            ['2', '意味をつなぐ'],
            ['3', '単語を暗記'],
          ].map(([number, label]) => (
            <li key={number} className="rounded-2xl bg-violet-50 px-2 py-2.5 text-center">
              <span className="mx-auto grid h-6 w-6 place-items-center rounded-full bg-violet-600 text-xs font-extrabold text-white">{number}</span>
              <span className="mt-1.5 block text-xs font-extrabold leading-snug text-violet-900">{label}</span>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        aria-label="語源カードの収録状況"
        data-etymology-corpus-summary
      >
        <div className="grid grid-cols-3 divide-x divide-slate-200 text-center">
          {[
            ['語源カード', ETYMOLOGY_SUMMARY.cards],
            ['カードに紐づく単語', ETYMOLOGY_SUMMARY.total],
            ['成り立ちが読める単語', ETYMOLOGY_WORD_STORIES.length],
          ].map(([label, value]) => (
            <div key={label} className="px-2 py-2.5">
              <p className="text-[10px] font-extrabold text-slate-500">{label}</p>
              <p className="font-display text-lg font-extrabold tabular-nums text-slate-900">
                {value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>

      <LearningEntryCard
        data-etymology-entry="all"
        emoji="🌱"
        accentColor="#7c3aed"
        title="語源カードの全範囲"
        subtitle="語根の形と意味を、単語・熟語と同じ暗記とテストで身につける"
        countLabel={`全${ETYMOLOGY_SUMMARY.cards.toLocaleString('ja-JP')}枚`}
        status={cardStatus}
        units={{ learning: '枚', quiz: '問' }}
        note={progress.due > 0 ? `復習が必要 ${progress.due}枚` : '次の復習日まで待つ'}
        noteTone={progress.due > 0 ? 'alert' : 'muted'}
        studyAriaLabel="語源カードの全範囲を暗記"
        onStudy={() => startStudy(
          ETYMOLOGY_PACKS.map((card) => card.id),
          '語源カードの全範囲',
        )}
        quizAriaLabel="語源カードの全範囲をテスト"
        onQuiz={() => startQuiz(
          ETYMOLOGY_PACKS.map((card) => card.id),
          '語源カードの全範囲',
        )}
        catalogAriaLabel="語源カードを一覧で確認する"
        onCatalog={openCatalog}
      />

      {/* しぼった範囲の暗記・テストと、進み具合・系統でしぼる操作は、画面下部の枠に置く（2026-12-09）。
          本文に同じ「語源カードの全範囲」が上の入口と2つ並んでいたため。 */}
      <CatalogTools
        open={scopeOpen}
        onToggle={() => setScopeOpen((current) => !current)}
        label="しぼり込み"
        summary={scopeLabel}
        narrowed={status !== 'all' || family !== 'all'}
        toggleProps={{ 'data-etymology-scope-toggle': true }}
        counts={(
          <p className="truncate text-[11px] font-extrabold text-ink/60" data-etymology-scope-summary>
            {/* しぼっていないときは範囲の名前を出さない（上の入口の「語源カードの全範囲」と重ねない）。 */}
            {`${status === 'all' && family === 'all' ? '全' : `${scopeLabel}・`}${cards.length.toLocaleString('ja-JP')}枚・紐づく${studyIds.length.toLocaleString('ja-JP')}語`}
          </p>
        )}
        tabs={(
          <div className="grid grid-cols-3 gap-1" data-etymology-actions>
            <button
              type="button"
              onClick={() => startStudy(cardIds, `${scopeLabel}を暗記`)}
              disabled={cardIds.length === 0}
              aria-label="この絞り込みの語源カードを暗記"
              className="min-h-11 whitespace-nowrap rounded-xl bg-violet-600 px-1 text-[11px] font-extrabold text-white disabled:opacity-40"
            >
              語根を暗記
            </button>
            <button
              type="button"
              onClick={() => startQuiz(cardIds, `${scopeLabel}のテスト`)}
              disabled={cardIds.length === 0}
              aria-label="この絞り込みの語源カードをテスト"
              className="min-h-11 whitespace-nowrap rounded-xl border border-violet-200 bg-white px-1 text-[11px] font-extrabold text-violet-700 disabled:opacity-40"
            >
              語根テスト
            </button>
            <button
              type="button"
              onClick={studyWords}
              disabled={studyIds.length === 0}
              aria-label="この絞り込みの語源カードに紐づく単語を暗記"
              className="min-h-11 whitespace-nowrap rounded-xl border border-violet-200 bg-white px-1 text-[11px] font-extrabold text-violet-700 disabled:opacity-40"
              data-etymology-word-study-action
            >
              単語を暗記
            </button>
          </div>
        )}
      >
        <div className="grid grid-cols-2 gap-2" aria-label="語源カードの進み具合で絞り込む">
          {STATUSES.map((id) => {
            const selected = status === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectStatus(id)}
                className={cx(
                  'min-h-11 rounded-xl px-3 text-left text-xs font-extrabold ring-1 transition-colors',
                  selected
                    ? 'bg-violet-600 text-white ring-violet-600'
                    : 'bg-white text-slate-600 ring-slate-200',
                )}
              >
                {ETYMOLOGY_STATUS_META[id].short} {statusCount(progress, id)}枚
              </button>
            )
          })}
        </div>
        <div aria-label="語源カードを系統で絞り込む">
          <p className="px-1 text-xs font-extrabold text-slate-500">系統でしぼる</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {FAMILIES.map((id) => {
              const selected = family === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectFamily(id)}
                  className={cx(
                    'min-h-11 rounded-xl px-3 text-xs font-extrabold ring-1 transition-colors',
                    selected
                      ? 'bg-violet-600 text-white ring-violet-600'
                      : 'bg-white text-slate-600 ring-slate-200',
                  )}
                >
                  {FAMILY_SHORT[id]} {familyCounts[id]}枚
                </button>
              )
            })}
          </div>
        </div>
      </CatalogTools>

      <section
        className="rounded-2xl border border-slate-200 bg-white p-3"
        aria-labelledby="etymology-progress-heading"
        data-etymology-dashboard
      >
        <div className="flex items-start justify-between gap-3 px-1">
          <div>
            <h2 id="etymology-progress-heading" className="font-display text-base font-extrabold text-slate-900">語源カードの進み具合</h2>
            <p className="text-xs font-bold text-slate-500">取り組み {progress.started} / {progress.total}枚</p>
          </div>
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-700">
            今日復習 {progress.due}
          </span>
        </div>
        {/* 上の「語源カードの全範囲」の棒と同じ数え方（最後の暗記の答え）。2026-12-16 まで箱の段階で数え、
            同じ画面の2本の棒が同じ「学習済・復習中・未学習」で違う数を出していた。 */}
        <StatusDistributionBar
          kind="learning"
          counts={cardStatus.learning}
          className="mt-3"
          compact
          unit="枚"
        />
        <p className="mt-3 rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold leading-relaxed text-violet-800">
          紐づく英単語のほうは、{wordProgress.mastered}枚分が学習済み・{wordProgress.due}枚分が今日の復習です。
          {'画面下部の「単語を暗記」は、これまでどおり英単語の学習記録に入ります。'}
        </p>
      </section>

      <section aria-labelledby="etymology-card-heading" data-etymology-card-browser>
        <div className="mb-2 px-1">
          <h2 id="etymology-card-heading" className="font-display text-base font-extrabold text-slate-900">カードを選ぶ</h2>
          <p className="text-xs font-bold leading-relaxed text-slate-500">
            {'語根を選ぶと、意味と関連する単語を確認できます。'}
            {'ラテン語系・ギリシャ語系のほか、英語の土着語（be- / -th / grow・grass・green など）もここから学べます。'}
          </p>
        </div>

        {cards.length ? (
          <div className="space-y-2.5">
            {cards.slice(0, visible).map((card) => {
              const examples = card.exampleIds.map(getWord).filter(Boolean)
              const presentation = statusPresentation(card, etymologySrs)
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => navigate('etymologyPack', { packId: card.id })}
                  className="w-full text-left transition active:scale-[0.99]"
                  data-return-row={card.id}
                >
                  <Card className="p-3.5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 text-xl" aria-hidden="true">{card.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-start gap-2">
                          <h3 className="min-w-0 flex-1 font-display text-base font-extrabold leading-tight text-ink">
                            {card.title}
                          </h3>
                          <span className={cx('shrink-0 rounded-full px-2 py-1 text-xs font-extrabold', presentation.className)}>
                            {presentation.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-bold leading-relaxed text-slate-500">{card.rootOrigin}</p>
                        <p className="mt-1 line-clamp-2 text-xs font-extrabold leading-relaxed text-violet-700">
                          {examples.map((word) => word.word).join('・')}
                          {card.coverageIds.length > examples.length ? ` ほか${card.coverageIds.length - examples.length}語` : ''}
                        </p>
                      </div>
                      <span className="mt-3 text-brand-300"><ArrowRight size={17} /></span>
                    </div>
                  </Card>
                </button>
              )
            })}
          </div>
        ) : (
          <Card className="p-6 text-center">
            <p className="font-display text-base font-extrabold text-ink">この進み具合のカードはありません</p>
            <p className="mt-1 text-xs font-bold text-ink/45">別の進み具合へ切り替えてください。</p>
          </Card>
        )}

        {visible < cards.length && (
          <LoadMoreButton className="mt-3" count={visible} onMore={() => setVisible(visible + PAGE_SIZE)}>
            次の{Math.min(PAGE_SIZE, cards.length - visible)}枚を表示
          </LoadMoreButton>
        )}
      </section>

      <p className="px-1 text-xs font-bold leading-relaxed text-slate-400">
        {`${ETYMOLOGY_SUMMARY.cards.toLocaleString()}枚・紐づく${ETYMOLOGY_SUMMARY.total.toLocaleString()}語。`}
        {`カードに載らない語をふくめ${ETYMOLOGY_WORD_STORIES.length.toLocaleString()}語すべての成り立ちを、単語画面から読めます。`}
      </p>
    </>
  )

  const listView = (
    <>
      {/* 件数・学習とテストの切替・一覧と暗記の切替は画面下部の「一覧」、検索は「しぼり込み」の欄（2026-12-09）。 */}
      <CatalogTools
        open={filtersOpen}
        onToggle={() => setFiltersOpen((current) => !current)}
        label="しぼり込み"
        summary={query.trim() ? `検索「${query.trim()}」` : 'すべて'}
        narrowed={Boolean(query.trim())}
        toggleProps={{ 'data-etymology-list-tools-toggle': true }}
        viewTabs={<LearningViewTabs view={view} onChange={setView} />}
      >
        <label className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm ring-1 ring-slate-200">
          <Search size={18} className="text-ink/35" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="語根・意味・由来で検索"
            aria-label="語源カードを検索"
            className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-ink/30"
          />
        </label>
      </CatalogTools>

      <NormalLearningRecordList
        entryId="etymology"
        contentId="etymology"
        items={listCards}
        unit="枚"
        onOpen={(item) => navigate('etymologyPack', { packId: item.id })}
        openLabel="語源カードを開く"
        openHint="カード"
        emptyMessage="一致する語源カードがありません。"
      />
    </>
  )

  return (
    <div className="pb-6">
      <ScreenHeader
        title="語源"
        subtitle="語根そのものを暗記・テスト・一覧で確認"
        right={(
          <IconButton onClick={openCatalog} aria-label="語源カードを検索">
            <Search size={22} />
          </IconButton>
        )}
      />

      <div className="space-y-4 px-4">
        {/* 一覧を確認では、学ぶ／一覧を確認の切替は CatalogTools が一覧の上に置く。 */}
        {view !== 'list' && <LearningViewTabs view={view} onChange={setView} />}
        {view === 'list' ? listView : homeView}
      </div>
    </div>
  )
}

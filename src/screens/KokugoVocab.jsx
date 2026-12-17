import { useMemo, useState } from 'react'
import { todayIndex, useScreenParam, useStore } from '../store/useStore.js'
import { ChooserTile, ChooserTiles, ReviewTodayRow, TodayCard, WordBookTile } from '../components/ContentTop.jsx'
import { contentReviewSummary, reviewTargetItems } from '../lib/contentReview.js'
import { WordBookButton, WordBookStudySheet } from '../components/WordListSheet.jsx'
import {
  KOKUGO_VOCAB_DOMAIN_BY_ID,
  KOKUGO_VOCAB_DOMAIN_IDS,
  KOKUGO_VOCAB_LEVELS,
  KOKUGO_VOCAB_QUESTIONS,
  KOKUGO_VOCAB_QUIZ_DOMAIN,
  kokugoVocabItems,
  plainSentence,
} from '../data/kokugo-vocab/index.js'
import { Button, IconButton, cx } from '../components/ui.jsx'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningEntryCard } from '../components/LearningEntryCard.jsx'
import { LearningViewTabs } from '../components/LearningViewTabs.jsx'
import { CatalogTools } from '../components/CatalogTools.jsx'
import { NormalLearningRecordList } from '../components/NormalLearningRecordListLoader.jsx'
import { KokugoVocabDetail } from '../components/KokugoVocabParts.jsx'
import { summarizeSrsItemsWithQuestions } from '../lib/contentProgress.js'
import { scrollScreenToTop } from '../lib/screenScroll.js'
import { readChoice, readListView, readOpen, readOpenId, readText } from '../lib/screenParams.js'
import { ArrowRight, Book, Cards, Search } from '../components/Icons.jsx'

const readDomain = readChoice(KOKUGO_VOCAB_DOMAIN_IDS, 'kanjiWrite')

// 一覧の名前（学習の記録の通常入口）。分野の教材の名前と同じ。
const RECORD_LIST_IDS = Object.freeze({
  kanjiWrite: 'kokugo-kanji-write',
  kanjiRead: 'kokugo-kanji-read',
  yoji: 'kokugo-yoji',
  kotowaza: 'kokugo-kotowaza',
  abstract: 'kokugo-abstract',
})
const readLevel = readChoice(['all', ...KOKUGO_VOCAB_LEVELS.map((level) => level.id)], 'all')

const searchTextOf = (item) => [
  item.title, item.yomi, item.meaning, plainSentence(item.sentence), item.note,
  ...(item.synonyms ?? []), ...(item.antonyms ?? []),
].filter(Boolean).join(' ')

// 国語の語彙の分野1つのトップ（今日の学習・段ごとの暗記とテスト）と一覧。domain で分野を受け取る。
export function KokugoVocabScreen() {
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.kokugoVocabSrs)
  const quizResults = useStore((state) => state.contentQuizResults)
  const [wordBookOpen, setWordBookOpen] = useState(false)
  const [domainId] = useScreenParam('domain', readDomain)
  // 一覧の見え方は params に置き、暗記・テストから戻ったときも同じ一覧から続ける。
  const [level, setLevel] = useScreenParam('level', readLevel)
  const [query, setQuery] = useScreenParam('query', readText)
  const [openId, setOpenId] = useScreenParam('openId', readOpenId)
  const [view, setView] = useScreenParam('view', readListView)
  const [filtersOpen, setFiltersOpen] = useScreenParam('filtersOpen', readOpen)

  const domain = KOKUGO_VOCAB_DOMAIN_BY_ID[domainId]
  const allItems = kokugoVocabItems(domainId)
  const questionsOf = (targetItems) => {
    const ids = new Set(targetItems.map((item) => item.id))
    return KOKUGO_VOCAB_QUESTIONS.filter((question) => ids.has(question.itemId))
  }
  const statusOf = (targetItems) => summarizeSrsItemsWithQuestions({
    items: targetItems,
    srs,
    questions: questionsOf(targetItems),
    quizResults,
    quizDomain: KOKUGO_VOCAB_QUIZ_DOMAIN,
  })

  const items = useMemo(() => {
    const base = kokugoVocabItems(domainId, level)
    const normalized = query.trim()
    if (!normalized) return base
    return base.filter((item) => searchTextOf(item).includes(normalized))
  }, [domainId, level, query])

  const returnTo = { screen: 'kokugoVocab', params: { domain: domainId } }
  const study = (targetItems, title) => navigate('kokugoVocabStudy', {
    domain: domainId, ids: targetItems.map((item) => item.id), title,
  })
  const quiz = (targetItems, title) => navigate('kokugoVocabQuiz', {
    domain: domainId, ids: targetItems.map((item) => item.id), title,
  })
  const openCatalog = (levelId = 'all') => {
    scrollScreenToTop()
    setLevel(levelId)
    setQuery('')
    setView('list')
  }

  // 今日の学習：この分野の復習。今日の分がなければ、学んだ語を復習日が近い順に。
  const review = contentReviewSummary(allItems, srs, todayIndex())

  const homeView = (
    <div className="pb-8" data-kokugo-vocab-top={domainId}>
      <ScreenHeader
        title={domain.label}
        subtitle={domain.subtitle}
        right={(
          <IconButton onClick={() => openCatalog('all')} aria-label={`${domain.label}を検索`}>
            <Search size={22} />
          </IconButton>
        )}
      />
      <div className="space-y-3 px-4">
        <TodayCard data-kokugo-vocab-today>
          <ReviewTodayRow
            state={review.state}
            due={review.dueItems.length}
            nextInDays={review.nextInDays}
            unit={domain.unit}
            onStart={() => study(
              reviewTargetItems(review),
              review.state === 'due' ? `${domain.label}・今日の復習` : `${domain.label}・復習日より前に練習`,
            )}
          />
        </TodayCard>

        <ChooserTiles data-kokugo-vocab-choosers>
          <ChooserTile
            onClick={() => openCatalog('all')}
            data-kokugo-vocab-catalog-entry
            aria-label={`${domain.label}の一覧で探す。全${allItems.length}${domain.unit}`}
            icon={<Book size={19} />}
            iconClassName="bg-teal-100 text-teal-700"
            label="一覧"
          >
            全{allItems.length}{domain.unit}
          </ChooserTile>
          <WordBookTile domain="kokugoVocab" returnTo={returnTo} />
        </ChooserTiles>

        <LearningEntryCard
          data-kokugo-vocab-all
          emoji={domain.emoji}
          accentColor={domain.color}
          title={`${domain.label}の全範囲`}
          countLabel={`全${allItems.length}${domain.unit}`}
          subtitle={domain.subtitle}
          status={statusOf(allItems)}
          units={{ learning: domain.unit, quiz: '問' }}
          studyAriaLabel={`${domain.label}の全範囲を暗記`}
          onStudy={() => study(allItems, `${domain.label}・全範囲`)}
          quizAriaLabel={`${domain.label}の全範囲をテスト`}
          onQuiz={() => quiz(allItems, `${domain.label}・全範囲のテスト`)}
          catalogLabel="一覧を確認"
          catalogAriaLabel={`${domain.label}の全範囲を一覧で確認する`}
          onCatalog={() => openCatalog('all')}
        />

        <h2 className="px-1 pt-2 font-display text-base font-extrabold text-ink/80">段から選ぶ</h2>
        {KOKUGO_VOCAB_LEVELS.map((meta) => {
          const levelItems = kokugoVocabItems(domainId, meta.id)
          if (!levelItems.length) return null
          return (
            <LearningEntryCard
              key={meta.id}
              data-kokugo-vocab-level={meta.id}
              emoji={meta.mark}
              accentColor={meta.color}
              title={meta.label}
              countLabel={`${levelItems.length}${domain.unit}`}
              subtitle={meta.detail}
              status={statusOf(levelItems)}
              units={{ learning: domain.unit, quiz: '問' }}
              studyAriaLabel={`${meta.label}の${domain.label}を暗記`}
              onStudy={() => study(levelItems, `${domain.label}・${meta.label}`)}
              quizAriaLabel={`${meta.label}の${domain.label}をテスト`}
              onQuiz={() => quiz(levelItems, `${domain.label}・${meta.label}のテスト`)}
              catalogLabel="一覧を確認"
              catalogAriaLabel={`${meta.label}の${domain.label}を一覧で確認する`}
              onCatalog={() => openCatalog(meta.id)}
            />
          )
        })}
      </div>
    </div>
  )

  const levelLabel = KOKUGO_VOCAB_LEVELS.find((meta) => meta.id === level)?.label ?? 'すべての段'
  const catalogView = (
    <div className="pb-8" data-kokugo-vocab-catalog={domainId}>
      <ScreenHeader title={`${domain.label}の一覧を確認`} compact />
      <div className="space-y-3 px-4 pt-3">
        <CatalogTools
          open={filtersOpen}
          onToggle={() => setFiltersOpen((current) => !current)}
          summary={`${levelLabel}${query.trim() ? `・検索「${query.trim()}」` : ''}`}
          narrowed={level !== 'all' || Boolean(query.trim())}
          toolsClassName="space-y-3"
          label="しぼり込み"
          toggleProps={{ 'data-kokugo-vocab-tools-toggle': true }}
          viewTabs={(
            <LearningViewTabs
              view="list"
              onChange={setView}
              learnLabel="学ぶ"
              listLabel="一覧を確認"
              label={`${domain.label}の見方`}
            />
          )}
        >
          <label className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm">
            <Search size={18} className="text-ink/35" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="語・読み・意味で検索"
              aria-label={`${domain.label}を検索`}
              className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-ink/30"
            />
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setLevel('all')}
              className={cx(
                'shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors',
                level === 'all' ? 'bg-teal-700 text-white' : 'bg-white text-ink/55',
              )}
            >
              すべて {allItems.length}
            </button>
            {KOKUGO_VOCAB_LEVELS.map((meta) => (
              <button
                type="button"
                key={meta.id}
                onClick={() => setLevel(meta.id)}
                className={cx(
                  'shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors',
                  level === meta.id ? 'text-white' : 'bg-white text-ink/55',
                )}
                style={level === meta.id ? { backgroundColor: meta.color } : undefined}
              >
                {meta.label} {kokugoVocabItems(domainId, meta.id).length}
              </button>
            ))}
          </div>
        </CatalogTools>
        <section>
          <div className="mb-2 flex items-end justify-between px-1">
            <h2 className="font-display text-lg font-extrabold text-ink">{domain.label}</h2>
            <button
              type="button"
              onClick={() => setWordBookOpen(true)}
              aria-haspopup="dialog"
              className="flex items-center gap-1 text-xs font-extrabold text-teal-700"
            >
              <Cards size={14} /> 単語帳 <ArrowRight size={14} />
            </button>
          </div>
          <p className="mb-2 px-1 text-xs font-bold text-ink/45">{items.length}{domain.unit}</p>
          <NormalLearningRecordList
            entryId={RECORD_LIST_IDS[domainId]}
            contentId={domain.contentId}
            items={items}
            unit={domain.unit}
            onOpen={(item) => setOpenId((current) => current === item.id ? null : item.id)}
            openLabel="説明を見る"
            openHint="説明"
            emptyMessage="一致する語がありません。"
            renderAfter={(item) => openId === item.id && (
              <div
                className="mt-2 space-y-3 rounded-2xl border border-teal-100 bg-teal-50/40 p-4 animate-slide-up"
                data-kokugo-vocab-open={item.id}
              >
                <WordBookButton domain="kokugoVocab" itemId={item.id} itemLabel={item.title} className="text-teal-700" />
                <KokugoVocabDetail item={item} />
                <div className="grid grid-cols-2 gap-2">
                  <Button size="sm" onClick={() => study([item], item.title)}>
                    <Book size={15} /> 暗記
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => quiz([item], item.title)}>
                    <Cards size={15} /> テスト
                  </Button>
                </div>
              </div>
            )}
          />
        </section>
      </div>
    </div>
  )

  return (
    <>
      {view === 'list' ? catalogView : homeView}
      <WordBookStudySheet
        open={wordBookOpen}
        onClose={() => setWordBookOpen(false)}
        domain="kokugoVocab"
        returnTo={returnTo}
      />
    </>
  )
}

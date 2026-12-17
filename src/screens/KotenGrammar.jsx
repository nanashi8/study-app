import { useMemo, useState } from 'react'
import { isDue, todayIndex, useScreenParam, useStore } from '../store/useStore.js'
import { ChooserTile, ChooserTiles, ReviewTodayRow, TodayCard, WordBookTile } from '../components/ContentTop.jsx'
import { contentReviewSummary, reviewTargetItems } from '../lib/contentReview.js'
import { WordBookButton, WordBookStudySheet } from '../components/WordListSheet.jsx'
import {
  KOTEN_GRAMMAR,
  KOTEN_GRAMMAR_BY_ID,
  KOTEN_GRAMMAR_CATEGORIES,
  kotenGrammarByCategory,
} from '../data/koten-grammar.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../data/koten-grammar-questions.js'
import { KOTEN_GRAMMAR_SYSTEMS, kotenGrammarSystemItemIds } from '../data/koten-grammar-systems.js'
import { KotenText } from '../components/KotenFurigana.jsx'
import {
  KotenGrammarLevelChip,
  KotenGrammarNotes,
  KotenGrammarSystemLinks,
  KotenGrammarSystemTable,
  KotenGrammarTables,
} from '../components/KotenGrammarExtras.jsx'
import {
  Button,
  IconButton,
  cx,
} from '../components/ui.jsx'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningEntryCard } from '../components/LearningEntryCard.jsx'
import { LearningViewTabs } from '../components/LearningViewTabs.jsx'
import { CatalogTools } from '../components/CatalogTools.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { NormalLearningRecordList } from '../components/NormalLearningRecordListLoader.jsx'
import { summarizeSrsItemsWithQuestions } from '../lib/contentProgress.js'
import { scrollScreenToTop } from '../lib/screenScroll.js'
import { readChoice, readOpen, readOpenId, readText } from '../lib/screenParams.js'
import {
  ArrowRight,
  Book,
  BookOpen,
  Cards,
  Lightbulb,
  Search,
} from '../components/Icons.jsx'

function CategoryCard({ meta, items, srs, questions, quizResults, onStudy, onQuiz, onCatalog }) {
  const status = summarizeSrsItemsWithQuestions({
    items,
    srs,
    questions,
    quizResults,
    quizDomain: 'koten-grammar',
  })
  return (
    <LearningEntryCard
      data-koten-grammar-category={meta.id}
      emoji={meta.emoji}
      accentColor={meta.color}
      title={meta.label}
      countLabel={`${items.length}項目`}
      subtitle={`${items.length}項目・${questions.length}問`}
      status={status}
      units={{ learning: '項目', quiz: '問' }}
      studyAriaLabel={`${meta.label}の古典文法を暗記`}
      onStudy={onStudy}
      quizAriaLabel={`${meta.label}の古典文法をテスト`}
      onQuiz={onQuiz}
      catalogLabel="一覧を確認"
      catalogAriaLabel={`${meta.label}の古典文法を一覧で確認する`}
      onCatalog={onCatalog}
    />
  )
}

// 体系表の入口。表ごとに、表に出てくる項目をまとめて暗記・テストする。
// 「表を開く」で使い分けの解説と表を出し、表の行を押すとその項目の説明を表の中に開く。
function SystemCard({ system, srs, quizResults, open, onToggle, onStudy, onQuiz, openRow, onToggleRow, renderItem }) {
  const ids = kotenGrammarSystemItemIds(system)
  const items = ids.map((id) => KOTEN_GRAMMAR_BY_ID[id]).filter(Boolean)
  const questions = KOTEN_GRAMMAR_QUESTIONS.filter((question) => question.grammarIds.some((id) => ids.includes(id)))
  const status = summarizeSrsItemsWithQuestions({
    items,
    srs,
    questions,
    quizResults,
    quizDomain: 'koten-grammar',
  })
  return (
    <LearningEntryCard
      data-koten-grammar-system={system.id}
      emoji={system.emoji}
      accentColor="#b45309"
      title={system.title}
      countLabel={`${items.length}項目`}
      subtitle={`${items.length}項目・${questions.length}問`}
      status={status}
      units={{ learning: '項目', quiz: '問' }}
      studyAriaLabel={`体系表「${system.title}」の項目をまとめて暗記`}
      onStudy={onStudy}
      quizAriaLabel={`体系表「${system.title}」の項目をテスト`}
      onQuiz={onQuiz}
      browseLabel={open ? '表を閉じる' : '表と使い分け'}
      browseIcon={<Lightbulb size={15} />}
      browseAriaLabel={`体系表「${system.title}」を${open ? '閉じる' : '開く'}`}
      browseProps={{ 'aria-expanded': open, 'data-koten-grammar-system-toggle': system.id }}
      onBrowse={onToggle}
    >
      {open && (
        <div className="mt-3 space-y-2.5" data-koten-grammar-system-detail={system.id}>
          <p className="rounded-2xl bg-amber-50/70 p-3 text-sm font-bold leading-relaxed text-ink/75 ring-1 ring-amber-100">
            <KotenText>{system.explain}</KotenText>
          </p>
          <p className="px-1 text-[11px] font-bold text-ink/45">{'左の欄を押すと、その項目の説明が開きます。'}</p>
          <KotenGrammarSystemTable
            system={system}
            openRow={openRow}
            onToggleRow={onToggleRow}
            renderItem={renderItem}
          />
        </div>
      )}
    </LearningEntryCard>
  )
}

// 文法辞典・体系表で開く、項目1つの説明。
function GrammarItemDetail({ item, onStudy, onQuiz, onOpenSystem, compact = false }) {
  return (
    <div
      className="space-y-3 rounded-2xl border border-amber-100 bg-amber-50/60 p-4 animate-slide-up"
      data-koten-grammar-detail={item.id}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {compact && <span className="text-sm font-extrabold text-ink"><KotenText>{item.title}</KotenText></span>}
        <KotenGrammarLevelChip item={item} />
      </div>
      {!compact && <WordBookButton domain="kotenGrammar" itemId={item.id} itemLabel={item.title} className="text-amber-700" />}
      <div>
        <p className="text-[10px] font-extrabold tracking-wide text-amber-600">意味・働き</p>
        <p className="mt-1 text-sm font-extrabold leading-relaxed text-ink/80"><KotenText>{item.meaning}</KotenText></p>
      </div>
      <div>
        <p className="text-[10px] font-extrabold tracking-wide text-amber-600">活用・形</p>
        <p className="mt-1 text-sm font-bold leading-relaxed text-ink/75"><KotenText>{item.forms}</KotenText></p>
      </div>
      <div>
        <p className="text-[10px] font-extrabold tracking-wide text-amber-600">接続</p>
        <p className="mt-1 text-sm font-bold leading-relaxed text-ink/75"><KotenText>{item.connection}</KotenText></p>
      </div>
      <p className="text-sm font-bold leading-relaxed text-ink/65"><KotenText>{item.summary}</KotenText></p>
      <div className="rounded-2xl bg-white p-3">
        <p className="font-serif font-bold text-ink"><KotenText>{item.example.ja}</KotenText></p>
        <p className="mt-1 text-xs font-bold text-ink/50"><KotenText>{item.example.gendai}</KotenText></p>
      </div>
      <KotenGrammarTables item={item} />
      <KotenGrammarNotes item={item} />
      {onOpenSystem && <KotenGrammarSystemLinks item={item} onOpenSystem={onOpenSystem} />}
      <div className="grid grid-cols-2 gap-2">
        <Button size="sm" onClick={() => onStudy([item], item.title)}>
          <Book size={15} /> 暗記
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onQuiz([item], item.title)}>
          <Cards size={15} /> テスト
        </Button>
      </div>
    </div>
  )
}

const readCategory = readChoice(['all', ...KOTEN_GRAMMAR_CATEGORIES.map((meta) => meta.id)], 'all')
const readView = readChoice(['home', 'list', 'systems'], 'home')
const readSystem = readChoice(KOTEN_GRAMMAR_SYSTEMS.map((system) => system.id), null)

export function KotenGrammarScreen() {
  const navigate = useStore((state) => state.navigate)
  const grammarSrs = useStore((state) => state.kotenGrammarSrs)
  const [wordBookOpen, setWordBookOpen] = useState(false)
  // 一覧の見え方は params に置き、暗記・テストから戻ったときも同じ一覧・同じ項目から続ける。
  const [category, setCategory] = useScreenParam('category', readCategory)
  const [query, setQuery] = useScreenParam('query', readText)
  const [openId, setOpenId] = useScreenParam('openId', readOpenId)
  const [view, setView] = useScreenParam('view', readView)
  const [filtersOpen, setFiltersOpen] = useScreenParam('filtersOpen', readOpen)
  const [openSystem, setOpenSystem] = useScreenParam('system', readSystem)
  const [systemRow, setSystemRow] = useScreenParam('systemRow', readOpenId)

  const quizResults = useStore((state) => state.contentQuizResults)
  const totalStatus = summarizeSrsItemsWithQuestions({
    items: KOTEN_GRAMMAR,
    srs: grammarSrs,
    questions: KOTEN_GRAMMAR_QUESTIONS,
    quizResults,
    quizDomain: 'koten-grammar',
  })
  const dueItems = KOTEN_GRAMMAR.filter(
    (item) => grammarSrs[item.id] && isDue(grammarSrs[item.id]),
  )

  const items = useMemo(() => {
    const base = category === 'all' ? KOTEN_GRAMMAR : kotenGrammarByCategory(category)
    const normalized = query.trim().toLowerCase()
    if (!normalized) return base
    return base.filter((item) =>
      [item.title, item.forms, item.connection, item.meaning, item.summary, item.usage ?? '']
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    )
  }, [category, query])

  const study = (targetItems, title) =>
    navigate('kotenGrammarStudy', {
      ids: targetItems.map((item) => item.id),
      title,
    })
  const quiz = (targetItems, title) =>
    navigate('kotenGrammarQuiz', {
      ids: targetItems.map((item) => item.id),
      title,
    })
  const openCatalog = (categoryId = 'all') => {
    scrollScreenToTop()
    setCategory(categoryId)
    setQuery('')
    setView('list')
  }
  // 体系表を開く。項目の説明から来たときは、その表を開いた状態で見せる。
  const openSystems = (systemId = null) => {
    scrollScreenToTop()
    setOpenSystem(systemId)
    setSystemRow(null)
    setView('systems')
  }

  // 今日の学習：古典文法の復習。今日の分がなければ、学んだ項目を復習日が近い順に。
  const review = contentReviewSummary(KOTEN_GRAMMAR, grammarSrs, todayIndex())

  const homeView = (
    <div className="pb-8">
      <ScreenHeader
        title="古典文法"
        subtitle="暗記 → 文中で見抜く → 日を空けてもう一度確認"
        right={(
          <IconButton onClick={() => openCatalog('all')} aria-label="古典文法を検索">
            <Search size={22} />
          </IconButton>
        )}
      />
      <div className="space-y-3 px-4">
        <TodayCard data-koten-grammar-today>
          <ReviewTodayRow
            state={review.state}
            due={review.dueItems.length}
            nextInDays={review.nextInDays}
            unit="項目"
            onStart={() => study(
              reviewTargetItems(review),
              review.state === 'due' ? '古典文法・今日の復習' : '古典文法・復習日より前に練習',
            )}
          />
        </TodayCard>

        {/* 分野のほかの選び方：文法辞典（一覧）と単語帳 */}
        <ChooserTiles data-koten-grammar-choosers>
          <ChooserTile
            onClick={() => openCatalog('all')}
            data-koten-grammar-dictionary-entry
            aria-label={`文法辞典で探す。全${KOTEN_GRAMMAR.length}項目`}
            icon={<Book size={19} />}
            iconClassName="bg-amber-100 text-amber-700"
            label="文法辞典"
          >
            全{KOTEN_GRAMMAR.length}項目
          </ChooserTile>
          <ChooserTile
            onClick={() => openSystems()}
            data-koten-grammar-systems-entry
            aria-label={`体系表でまとめて暗記。${KOTEN_GRAMMAR_SYSTEMS.length}表`}
            icon={<BookOpen size={19} />}
            iconClassName="bg-orange-100 text-orange-700"
            label="体系表"
          >
            {`${KOTEN_GRAMMAR_SYSTEMS.length}表`}
          </ChooserTile>
          <WordBookTile domain="kotenGrammar" returnTo={{ screen: 'kotenGrammar' }} />
        </ChooserTiles>

        <LearningEntryCard
          data-koten-grammar-catalog-entry
          emoji="📚"
          accentColor="#d97706"
          title="古典文法の全範囲"
          countLabel={`全${KOTEN_GRAMMAR.length}項目`}
          subtitle="識別・活用・敬語を、暗記と入試型3択で"
          status={totalStatus}
          units={{ learning: '項目', quiz: '問' }}
          note={dueItems.length > 0 ? `復習が必要 ${dueItems.length}項目` : undefined}
          noteTone={dueItems.length > 0 ? 'alert' : 'muted'}
          studyAriaLabel="古典文法の全範囲を暗記"
          onStudy={() => study(KOTEN_GRAMMAR, '古典文法・全範囲')}
          quizAriaLabel="古典文法の全範囲をテスト"
          onQuiz={() => quiz(KOTEN_GRAMMAR, '全範囲・受験型テスト')}
          catalogLabel="一覧を確認"
          catalogAriaLabel="古典文法の全項目を一覧で確認する"
          onCatalog={() => openCatalog('all')}
        />

        <h2 className="px-1 pt-2 font-display text-base font-extrabold text-ink/80">分野から選ぶ</h2>
        {KOTEN_GRAMMAR_CATEGORIES.map((meta) => {
          const categoryItems = kotenGrammarByCategory(meta.id)
          const categoryQuestions = KOTEN_GRAMMAR_QUESTIONS.filter(
            (question) => question.category === meta.id,
          )
          return (
            <CategoryCard
              key={meta.id}
              meta={meta}
              items={categoryItems}
              srs={grammarSrs}
              questions={categoryQuestions}
              quizResults={quizResults}
              onStudy={() => study(categoryItems, `${meta.label}を暗記`)}
              onQuiz={() => quiz(categoryItems, `${meta.label}・受験型テスト`)}
              onCatalog={() => openCatalog(meta.id)}
            />
          )
        })}
      </div>
    </div>
  )

  const categoryLabel = KOTEN_GRAMMAR_CATEGORIES.find((meta) => meta.id === category)?.label ?? 'すべて'
  const catalogView = (
    <div className="pb-8" data-koten-grammar-catalog={category}>
      <ScreenHeader title="古典文法の一覧を確認" compact />
      <div className="space-y-3 px-4 pt-3">
        <CatalogTools
          open={filtersOpen}
          onToggle={() => setFiltersOpen((current) => !current)}
          summary={`${categoryLabel}${query.trim() ? `・検索「${query.trim()}」` : ''}`}
          narrowed={category !== 'all' || Boolean(query.trim())}
          toolsClassName="space-y-3"
          label="しぼり込み"
          toggleProps={{ 'data-koten-grammar-tools-toggle': true }}
          viewTabs={(
            <LearningViewTabs
              view="list"
              onChange={setView}
              learnLabel="学ぶ"
              listLabel="一覧を確認"
              label="古典文法の見方"
            />
          )}
        >
          <label className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm">
            <Search size={18} className="text-ink/35" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="助動詞・意味・接続で検索"
              aria-label="古典文法を検索"
              className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-ink/30"
            />
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCategory('all')}
              className={cx(
                'shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors',
                category === 'all' ? 'bg-amber-600 text-white' : 'bg-white text-ink/55',
              )}
            >
              すべて {KOTEN_GRAMMAR.length}
            </button>
            {KOTEN_GRAMMAR_CATEGORIES.map((meta) => (
              <button
                key={meta.id}
                onClick={() => setCategory(meta.id)}
                className={cx(
                  'shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors',
                  category === meta.id ? 'text-white' : 'bg-white text-ink/55',
                )}
                style={category === meta.id ? { backgroundColor: meta.color } : undefined}
              >
                {meta.emoji} {meta.label} {kotenGrammarByCategory(meta.id).length}
              </button>
            ))}
          </div>
        </CatalogTools>
        <section>
          <div className="mb-2 flex items-end justify-between px-1">
            <div>
              <p className="text-[10px] font-extrabold text-amber-600">参考</p>
              <h2 className="font-display text-lg font-extrabold text-ink">文法辞典</h2>
            </div>
            <button
              onClick={() => setWordBookOpen(true)}
              aria-haspopup="dialog"
              className="flex items-center gap-1 text-xs font-extrabold text-amber-700"
            >
              <Cards size={14} /> 単語帳 <ArrowRight size={14} />
            </button>
          </div>
          <p className="mb-2 px-1 text-xs font-bold text-ink/45">{items.length}項目</p>
          <NormalLearningRecordList
            entryId="koten-grammar"
            contentId="koten-grammar"
            items={items}
            unit="項目"
            onOpen={(item) => setOpenId((current) => current === item.id ? null : item.id)}
            openLabel="文法の説明を見る"
            openHint="説明"
            emptyMessage="一致する文法がありません。"
            renderAfter={(item) => openId === item.id && (
              <div className="mt-2">
                <GrammarItemDetail item={item} onStudy={study} onQuiz={quiz} onOpenSystem={openSystems} />
              </div>
            )}
          />
        </section>
      </div>
    </div>
  )

  // 体系表：用言の活用・助動詞・助詞・敬語などを表にまとめ、表ごとにまとめて暗記・テストする。
  const systemsView = (
    <div className="pb-8" data-koten-grammar-systems-view>
      <ScreenHeader
        title="体系表でまとめて暗記"
        subtitle={`${KOTEN_GRAMMAR_SYSTEMS.length}表・全${KOTEN_GRAMMAR.length}項目`}
        compact
      />
      <div className="space-y-3 px-4 pt-3">
        <p className="px-1 text-xs font-bold leading-relaxed text-ink/50">
          {'用言の活用・助動詞・助詞・敬語などを表で見比べ、表ごとにまとめて暗記・テストします。'}
        </p>
        {KOTEN_GRAMMAR_SYSTEMS.map((system) => {
          const ids = kotenGrammarSystemItemIds(system)
          return (
            <SystemCard
              key={system.id}
              system={system}
              srs={grammarSrs}
              quizResults={quizResults}
              open={openSystem === system.id}
              onToggle={() => {
                setSystemRow(null)
                setOpenSystem((current) => current === system.id ? null : system.id)
              }}
              onStudy={() => study(ids.map((id) => KOTEN_GRAMMAR_BY_ID[id]), `${system.title}を暗記`)}
              onQuiz={() => quiz(ids.map((id) => KOTEN_GRAMMAR_BY_ID[id]), `${system.title}・受験型テスト`)}
              openRow={systemRow}
              onToggleRow={setSystemRow}
              renderItem={(id) => KOTEN_GRAMMAR_BY_ID[id] && (
                <GrammarItemDetail item={KOTEN_GRAMMAR_BY_ID[id]} onStudy={study} onQuiz={quiz} compact />
              )}
            />
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      {view === 'list' ? catalogView : view === 'systems' ? systemsView : homeView}
      <WordBookStudySheet
        open={wordBookOpen}
        onClose={() => setWordBookOpen(false)}
        domain="kotenGrammar"
        returnTo={{ screen: 'kotenGrammar' }}
      />
    </>
  )
}

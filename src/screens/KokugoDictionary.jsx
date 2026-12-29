import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import {
  KOKUGO_DICTIONARY_BY_ID,
  KOKUGO_DICTIONARY_COUNTS,
  KOKUGO_DICTIONARY_GROUPS,
  KOKUGO_DICTIONARY_TYPE_BY_ID,
  KOKUGO_DICTIONARY_TYPES,
  kokugoEntryTarget,
  normalizeKokugoQuery,
  searchKokugoDictionary,
} from '../lib/kokugoDictionary.js'
import {
  ABSTRACT_THEMES,
  ABSTRACT_THEME_BY_KEY,
  kokugoEntryTheme,
  kokugoEntryUsages,
  kokugoPassageReference,
  kokugoRuleLessons,
  kokugoThemeEntries,
} from '../lib/kokugoReadingReference.js'
import { wordBookCanStudy } from '../lib/wordBookLaunch.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Sheet } from '../components/Sheet.jsx'
import { WordBookButton } from '../components/WordListSheet.jsx'
import { Button, IconButton } from '../components/ui.jsx'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'
import { Search, Close, ArrowRight } from '../components/Icons.jsx'

// 国語辞書：国語アプリの全教材（語彙・古文・漢文・現代文）の項目を、英和辞書と同じく1本の見出しから引く。
// 2026-12-12 の依頼（requests/2026-12-12-kokugo-dictionary.json）。見出しと索引は lib/kokugoDictionary.js。
// 同じ日の依頼（requests/2026-12-12-kokugo-dictionary-reading-reference.json）で、読解の資料も兼ねるようにした：
// 本文での使われ方（用例）・抽象語句の評論のテーマと資料・テーマ別の一覧・現代文の本文の要旨と本文に出てくる語・
// 読み方のルールを使う問題。資料は lib/kokugoReadingReference.js。

const COLOR = '#0f766e'
// 一度に並べる見出しの数。続きは「続きを表示」で足していく。
const PAGE = 60
const TABS = [{ id: 'all', label: 'すべて' }, ...KOKUGO_DICTIONARY_GROUPS]

// 種類（漢字の書き・古文単語など）を、同じ位置・同じ形で示す。
// 短文解釈は本文がそのまま見出しなので、窓の題は書き出しだけにする（全文は窓の「本文」にある）。
const sheetTitle = (head) => (head.length > 40 ? `${head.slice(0, 20)}…` : head)

function KindBadge({ type }) {
  const meta = KOKUGO_DICTIONARY_TYPE_BY_ID[type]
  return (
    <span
      className="shrink-0 rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold text-white"
      style={{ backgroundColor: meta.color }}
    >
      {meta.label}
    </span>
  )
}

function EntryRow({ entry, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-2 rounded-2xl bg-white p-2.5 text-left shadow-sm active:bg-teal-50"
      data-kokugo-dictionary-entry={entry.id}
    >
      <KindBadge type={entry.type} />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="truncate font-display font-extrabold text-ink">{entry.head}</span>
          {entry.reading && entry.reading !== entry.head && (
            <span className="shrink-0 text-[11px] font-bold text-ink/45">{entry.reading}</span>
          )}
          {entry.level && <span className="ml-auto shrink-0 text-[10px] font-extrabold text-ink/40">{entry.level}</span>}
        </span>
        <span className="block truncate text-xs font-bold text-ink/55">{entry.meaning}</span>
      </span>
      <ArrowRight size={16} className="shrink-0 text-teal-300" />
    </button>
  )
}

// 欄の見出し。詳しい欄の中の資料の欄は、どれも同じ形で始める。
function SectionTitle({ children }) {
  return <h3 className="text-[11px] font-black text-teal-700">{children}</h3>
}

// 評論のテーマの資料：ひとことの説明・対立の軸・よくある論の運び・読むときの着眼点。
function ThemeReference({ theme, onList }) {
  return (
    <section className="space-y-2 rounded-2xl bg-indigo-50 px-3 py-2.5" data-kokugo-dictionary-theme={theme.id}>
      <SectionTitle>{`評論のテーマ「${theme.label}」の資料`}</SectionTitle>
      <p className="text-sm font-bold leading-relaxed text-ink">{theme.summary}</p>
      <div>
        <p className="text-[11px] font-black text-indigo-700">対立の軸</p>
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {theme.axes.map((axis) => (
            <li key={axis} className="rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-indigo-800 ring-1 ring-indigo-100">{axis}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[11px] font-black text-indigo-700">よくある論の運び</p>
        <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink">{theme.flow}</p>
      </div>
      <div>
        <p className="text-[11px] font-black text-indigo-700">読むときの着眼点</p>
        <ul className="mt-0.5 space-y-1">
          {theme.points.map((point) => (
            <li key={point} className="text-sm font-bold leading-relaxed text-ink">{`・${point}`}</li>
          ))}
        </ul>
      </div>
      {onList && (
        <button
          type="button"
          onClick={() => onList(theme.id)}
          className="w-full rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-indigo-700 ring-1 ring-indigo-200 active:bg-indigo-100"
          data-kokugo-dictionary-theme-list={theme.id}
        >
          {`このテーマの語（${kokugoThemeEntries(theme.id).length}語）を一覧で見る`}
        </button>
      )}
    </section>
  )
}

// 本文での使われ方：その語が使われている読解本文の文。押すとその本文（または項目）を開く。
function UsageList({ entry, onOpenTarget }) {
  const usages = useMemo(() => kokugoEntryUsages(entry), [entry])
  if (!usages.total) return null
  return (
    <section className="space-y-1.5" data-kokugo-dictionary-usages={usages.total}>
      <SectionTitle>本文での使われ方</SectionTitle>
      {usages.items.map((item) => {
        const at = item.term ? item.text.indexOf(item.term) : -1
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpenTarget(item.target)}
            className="block w-full rounded-2xl bg-amber-50 px-3 py-2 text-left active:bg-amber-100"
            data-kokugo-dictionary-usage={item.id}
          >
            <span className="block text-[10px] font-black text-amber-700">{`${item.sourceLabel}「${item.title}」`}</span>
            <span className="mt-0.5 block text-sm font-bold leading-relaxed text-ink">
              {at >= 0 ? (
                <>
                  {item.text.slice(0, at)}
                  <mark className="rounded bg-amber-200 px-0.5 text-ink">{item.term}</mark>
                  {item.text.slice(at + item.term.length)}
                </>
              ) : item.text}
            </span>
          </button>
        )
      })}
      {usages.total > usages.items.length && (
        <p className="px-1 text-[11px] font-bold text-ink/45">{`ほかに${usages.total - usages.items.length}文で使われています`}</p>
      )}
    </section>
  )
}

// 現代文の本文に出てくる辞書の語（抽象語句・四字熟語・ことわざ）。押すとその項目を開く。
function PassageKeywords({ keywords, onOpenEntry }) {
  if (!keywords.length) return null
  return (
    <section className="space-y-1.5" data-kokugo-dictionary-keywords={keywords.length}>
      <SectionTitle>{`本文に出てくる語（${keywords.length}語）`}</SectionTitle>
      <ul className="flex flex-wrap gap-1.5">
        {keywords.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpenEntry(item.id)}
              className="rounded-lg bg-white px-2 py-1 text-xs font-extrabold text-teal-800 ring-1 ring-teal-200 active:bg-teal-50"
              data-kokugo-dictionary-keyword={item.id}
            >
              {item.head}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// 読み方のルールを使う問題。押すとその本文を開く。
function RuleLessons({ lessons, onOpenTarget }) {
  if (!lessons.length) return null
  return (
    <section className="space-y-1.5" data-kokugo-dictionary-rule-lessons={lessons.length}>
      <SectionTitle>{`この読み方を使う問題（${lessons.length}問）`}</SectionTitle>
      {lessons.map((lesson) => (
        <button
          key={lesson.id}
          type="button"
          onClick={() => onOpenTarget(lesson.target)}
          className="block w-full rounded-2xl bg-sky-50 px-3 py-2 text-left active:bg-sky-100"
          data-kokugo-dictionary-rule-lesson={lesson.id}
        >
          <span className="block text-[10px] font-black text-sky-700">{`現代文「${lesson.title}」`}</span>
          <span className="mt-0.5 block text-sm font-bold leading-relaxed text-ink">{lesson.text}</span>
        </button>
      ))}
    </section>
  )
}

// 見出しを押して開く、項目の詳しい欄。下に、その項目を学ぶ行き先と単語帳ボタンを置く。
function EntrySheet({ entry, onClose, onGo, onOpenTarget, onOpenEntry, onListTheme }) {
  const studyable = entry?.notebook && wordBookCanStudy(entry.notebook)
  const theme = entry ? kokugoEntryTheme(entry) : null
  const passage = entry ? kokugoPassageReference(entry) : null
  const lessons = entry ? kokugoRuleLessons(entry) : []
  return (
    <Sheet
      open={Boolean(entry)}
      onClose={onClose}
      title={sheetTitle(entry?.head ?? '')}
      footer={entry && (
        <div className="space-y-2" data-kokugo-dictionary-actions>
          {entry.target ? (
            <Button full onClick={() => onGo(entry, 'open')} data-kokugo-dictionary-go="open">{entry.targetLabel}</Button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {studyable && <Button onClick={() => onGo(entry, 'study')} data-kokugo-dictionary-go="study">この項目を暗記</Button>}
              <Button
                variant={studyable ? 'secondary' : undefined}
                className={studyable ? '' : 'col-span-2'}
                onClick={() => onGo(entry, 'quiz')}
                data-kokugo-dictionary-go="quiz"
              >
                この項目のテスト
              </Button>
            </div>
          )}
          {entry.notebook && (
            <WordBookButton domain={entry.notebook} itemId={entry.itemId} itemLabel={entry.head} className="text-teal-700 ring-1 ring-teal-200" />
          )}
        </div>
      )}
    >
      {entry && (
        <div className="space-y-3 pb-2" data-kokugo-dictionary-detail={entry.id}>
          <div className="flex flex-wrap items-center gap-2">
            <KindBadge type={entry.type} />
            {entry.level && <span className="text-xs font-extrabold text-ink/50">{entry.level}</span>}
          </div>
          <dl className="space-y-2.5">
            {entry.fields.map((item) => (
              <div key={item.label} className="rounded-2xl bg-slate-50 px-3 py-2">
                <dt className="text-[11px] font-black text-teal-700">{item.label}</dt>
                <dd className="mt-0.5 whitespace-pre-line text-sm font-bold leading-relaxed text-ink">{item.text}</dd>
              </div>
            ))}
          </dl>
          <UsageList entry={entry} onOpenTarget={onOpenTarget} />
          {passage && <PassageKeywords keywords={passage.keywords} onOpenEntry={onOpenEntry} />}
          <RuleLessons lessons={lessons} onOpenTarget={onOpenTarget} />
          {theme && <ThemeReference theme={theme} onList={onListTheme} />}
          {passage?.theme && <ThemeReference theme={passage.theme} onList={onListTheme} />}
        </div>
      )}
    </Sheet>
  )
}

export function KokugoDictionaryScreen() {
  const navigate = useStore((s) => s.navigate)
  const replaceParams = useStore((s) => s.replaceParams)
  const params = useStore((s) => s.params)
  // 学習から戻ったときは、引いていた語・絞り込み・表示件数・開いていた項目から続ける。
  const [q, setQ] = useState(() => (typeof params.q === 'string' ? params.q : ''))
  const [group, setGroup] = useState(() => (TABS.some((tab) => tab.id === params.group) ? params.group : 'all'))
  const [paging, setPaging] = useState(() => ({
    key: `${group}\u001f${normalizeKokugoQuery(q)}\u001f${ABSTRACT_THEME_BY_KEY[params.theme] ? params.theme : ''}`,
    count: Number.isInteger(params.shown) && params.shown > PAGE ? params.shown : PAGE,
  }))
  // 評論のテーマ別の一覧を見ているときのテーマ（抽象語句をテーマで絞る）。
  const [themeId, setThemeId] = useState(() => (ABSTRACT_THEME_BY_KEY[params.theme] ? params.theme : null))
  const theme = themeId ? ABSTRACT_THEME_BY_KEY[themeId] : null
  const [openId, setOpenId] = useState(null)
  const opened = openId ? KOKUGO_DICTIONARY_BY_ID[openId] : null

  const query = normalizeKokugoQuery(q)
  const pool = useMemo(() => {
    if (!theme) return searchKokugoDictionary(query)
    const words = kokugoThemeEntries(theme.id)
    if (!query) return words
    const hits = new Set(searchKokugoDictionary(query))
    return words.filter((entry) => hits.has(entry))
  }, [query, theme])
  const counts = useMemo(() => {
    const tally = { all: pool.length, vocab: 0, koten: 0, kanbun: 0, gendai: 0 }
    for (const entry of pool) tally[entry.group] += 1
    return tally
  }, [pool])
  const listed = useMemo(() => (group === 'all' ? pool : pool.filter((entry) => entry.group === group)), [group, pool])
  const pagingKey = `${group}\u001f${query}\u001f${themeId ?? ''}`
  const shown = paging.key === pagingKey ? paging.count : PAGE

  const backParams = () => {
    const back = { q, group, shown, theme: themeId }
    replaceParams({ ...params, ...back })
    return back
  }
  const go = (entry, mode) => {
    const back = backParams()
    const target = kokugoEntryTarget(entry, mode, { screen: 'kokugoDictionary', params: back })
    if (!target) return
    setOpenId(null)
    navigate(target.screen, target.params)
  }
  // 用例・問題から本文へ。辞書の別の項目を指すときは、その項目の詳しい欄を開く。
  const openTarget = (target) => {
    if (target.entryId) {
      setOpenId(target.entryId)
      return
    }
    backParams()
    setOpenId(null)
    navigate(target.screen, target.params)
  }
  const listTheme = (id) => {
    setOpenId(null)
    setThemeId(id)
    setQ('')
    setGroup('all')
  }
  const showList = Boolean(query || theme)

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title="国語辞書"
        subtitle={`語彙${KOKUGO_DICTIONARY_COUNTS.vocab.toLocaleString()}・古文${KOKUGO_DICTIONARY_COUNTS.koten}・漢文${KOKUGO_DICTIONARY_COUNTS.kanbun}・現代文${KOKUGO_DICTIONARY_COUNTS.gendai}を収録`}
        color={COLOR}
      />

      <div className="px-4 pt-3">
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3 shadow-card ring-1 ring-teal-100 focus-within:ring-2 focus-within:ring-teal-300">
          <Search size={18} className="text-teal-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="言葉・読み・意味で検索（例: パラダイム、けんきょ、あはれ）"
            aria-label="国語辞書で引く言葉"
            data-kokugo-dictionary-input
            className="h-12 min-w-0 flex-1 bg-transparent font-bold text-ink outline-none placeholder:font-normal placeholder:text-ink/30"
          />
          {q && (
            <IconButton onClick={() => setQ('')} className="h-8 w-8" aria-label="クリア">
              <Close size={16} />
            </IconButton>
          )}
        </div>

        {theme && (
          <div className="mt-2 flex items-center gap-2 rounded-2xl bg-indigo-50 px-3 py-2" data-kokugo-dictionary-theme-filter={theme.id}>
            <span className="min-w-0 flex-1 text-xs font-extrabold text-indigo-800">{`評論のテーマ「${theme.label}」の抽象語句`}</span>
            <IconButton onClick={() => setThemeId(null)} className="h-7 w-7" aria-label="テーマの絞り込みを外す">
              <Close size={14} />
            </IconButton>
          </div>
        )}

        {showList && (
          <>
            {!theme && <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="教材で絞り込む">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGroup(tab.id)}
                  aria-pressed={group === tab.id}
                  data-kokugo-dictionary-tab={tab.id}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                    group === tab.id ? 'bg-teal-600 text-white' : 'bg-white text-ink/50 ring-1 ring-teal-100'
                  }`}
                >
                  {tab.label} {counts[tab.id]}
                </button>
              ))}
            </div>}
            <p className="mt-2 px-1 text-xs font-bold text-ink/40" data-kokugo-dictionary-count={listed.length}>
              {query ? `「${q.trim()}」に当たる${listed.length}件` : `${listed.length}語`}
            </p>
          </>
        )}
      </div>

      <div className="no-scrollbar mt-1 flex-1 overflow-y-auto px-4 pb-4" data-return-scroll="kokugo-dictionary">
        {theme && !query && (
          <div className="mb-2">
            <ThemeReference theme={theme} />
          </div>
        )}
        {!showList ? (
          <div className="px-2 py-8 text-center">
            <div className="text-4xl">📖</div>
            <p className="mt-3 font-extrabold text-ink/70">調べたい言葉を入力</p>
            <p className="mt-1 text-sm font-bold text-ink/40">漢字・かな・カタカナ、意味の言葉からも引けます</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-1.5" aria-label="収録している教材">
              {KOKUGO_DICTIONARY_TYPES.map((type) => (
                <li key={type.id}><KindBadge type={type.id} /></li>
              ))}
            </ul>
            <section className="mt-7 text-left" aria-label="評論のテーマ別に見る">
              <h2 className="px-1 text-xs font-black text-ink/50">評論のテーマ別に見る（読解の資料）</h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ABSTRACT_THEMES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => listTheme(item.id)}
                    className="rounded-2xl bg-white px-3 py-2 text-left shadow-sm active:bg-indigo-50"
                    data-kokugo-dictionary-theme-entry={item.id}
                  >
                    <span className="block text-sm font-extrabold text-indigo-800">{item.label}</span>
                    <span className="block text-[11px] font-bold text-ink/45">{`${kokugoThemeEntries(item.id).length}語`}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : listed.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm font-bold text-ink/40" data-kokugo-dictionary-empty>
            {pool.length ? 'この絞り込みでは見つかりませんでした' : `「${q.trim()}」は国語辞書にありません`}
          </p>
        ) : (
          <div className="space-y-2">
            {listed.slice(0, shown).map((entry) => (
              <EntryRow key={entry.id} entry={entry} onOpen={() => setOpenId(entry.id)} />
            ))}
            {listed.length > shown && (
              <LoadMoreButton count={shown} onMore={() => setPaging({ key: pagingKey, count: shown + PAGE })}>
                続きを表示（残り{listed.length - shown}件）
              </LoadMoreButton>
            )}
          </div>
        )}
      </div>

      <EntrySheet
        entry={opened}
        onClose={() => setOpenId(null)}
        onGo={go}
        onOpenTarget={openTarget}
        onOpenEntry={setOpenId}
        onListTheme={listTheme}
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { getLevel } from '../data/levels.js'
import {
  WAEI_ENTRIES,
  WAEI_ENTRY_BY_ID,
  WAEI_KANA_ROWS,
  normalizeWaeiQuery,
  searchWaeiDictionary,
  waeiEntriesByKana,
  waeiMatchRank,
} from '../lib/waeiDictionary.js'
import { sentenceSize } from '../lib/englishText.js'
import { phraseSpeechText } from '../lib/phrase-speech.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Sheet } from '../components/Sheet.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { PhraseDetailSheet } from '../components/PhraseDetailSheet.jsx'
import { UsageGuideSection } from '../components/UsageGuideCards.jsx'
import { PosBadge } from '../components/WordBits.jsx'
import { MeaningText } from '../components/MeaningText.jsx'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, Close, Lightbulb, Search } from '../components/Icons.jsx'

// 和英辞書：日本語の見出しから、その意味をもつ英単語・熟語・構文を引く（requests/2026-12-25-waei-dictionary.json）。
// 見出しと並びは lib/waeiDictionary.js。英語を押すと、英和辞書と同じ単語・熟語のカードが開く。

const COLOR = '#0369a1'
// 一度に並べる見出しの数。続きは「続きを表示」で足していく。
const PAGE = 40
// 1つの見出しにはじめから出す英語の数。残りは「ほかN件」を押すと開く。
// 引いた言葉とぴったり合う見出しは、全部の使い分けを見比べられるように、はじめから全部出す。
const ITEMS = 5
const KANA = new Set(WAEI_KANA_ROWS.flatMap((row) => row.chars))
const rowOf = (kana) => WAEI_KANA_ROWS.find((row) => row.chars.includes(kana)) ?? WAEI_KANA_ROWS[0]

// 英語1件の行。似た英語から選べるように、押す前に使い分けを見せる。押すと、その単語・熟語のカードを開く。
function EnglishRow({ item, onOpen }) {
  const { entry, kind } = item
  const isWord = kind === 'word'
  const text = isWord ? entry.word : entry.phrase
  const level = getLevel(entry.level)
  return (
    <div className="flex items-center gap-2 py-1.5" data-waei-item={item.key}>
      <SpeakButton text={isWord ? text : phraseSpeechText(entry)} size="sm" />
      <button type="button" onClick={onOpen} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left">
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className={cx('truncate font-display font-extrabold text-ink', !isWord && sentenceSize(text))}>{text}</span>
            <Chip color={level.color}>{level.label}</Chip>
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            {isWord
              ? <PosBadge pos={entry.pos} className="h-5 min-w-5 px-1 text-[10px]" />
              : <span className="shrink-0 text-[10px] font-extrabold text-ink/45">{entry.kind === 'syntax' ? '構文' : '熟語'}</span>}
            <span className="truncate text-xs font-bold text-ink/55"><MeaningText>{entry.meaning}</MeaningText></span>
          </span>
          {item.note && (
            <span className="mt-0.5 block text-[13px] font-bold leading-snug text-sky-900" data-waei-note={item.key}>{item.note}</span>
          )}
        </span>
        <ArrowRight size={16} className="shrink-0 text-sky-300" />
      </button>
    </div>
  )
}

function EntryCard({ entry, open, onToggle, onOpenItem, onOpenGuides }) {
  const items = open ? entry.items : entry.items.slice(0, ITEMS)
  const rest = entry.items.length - items.length
  return (
    <section className="rounded-2xl bg-white px-3 py-2.5 shadow-sm" data-waei-entry={entry.id}>
      <h2 className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-lg font-extrabold text-ink">{entry.head}</span>
        {entry.reading && <span className="text-[11px] font-bold text-ink/45">{entry.reading}</span>}
      </h2>
      <div className="divide-y divide-slate-100">
        {items.map((item) => <EnglishRow key={item.key} item={item} onOpen={() => onOpenItem(item)} />)}
      </div>
      {rest > 0 && (
        <button
          type="button"
          onClick={onToggle}
          className="mt-1 min-h-11 w-full rounded-xl bg-sky-50 text-xs font-extrabold text-sky-800 active:bg-sky-100"
          data-waei-more={entry.id}
        >
          {`ほか${rest}件を見る`}
        </button>
      )}
      {entry.guides.length > 0 && (
        <button
          type="button"
          onClick={onOpenGuides}
          className="mt-1.5 flex min-h-11 w-full items-center gap-2 rounded-xl bg-amber-50 px-3 py-1.5 text-left text-xs font-extrabold text-amber-800 active:bg-amber-100"
          data-waei-guides={entry.guides.map((guide) => guide.id).join(' ')}
        >
          <Lightbulb size={15} className="shrink-0" />
          <span className="min-w-0 flex-1">
            {entry.guides.length === 1 ? `使い分けカード：${entry.guides[0].title}` : `使い分けカード（${entry.guides.length}枚）`}
          </span>
          <ArrowRight size={15} className="shrink-0 text-amber-400" />
        </button>
      )}
    </section>
  )
}

export function WaeiDictionaryScreen() {
  const navigate = useStore((s) => s.navigate)
  const replaceParams = useStore((s) => s.replaceParams)
  const params = useStore((s) => s.params)
  // カードから戻ったときは、引いていた言葉・開いていたかな・表示件数・開いた見出しから続ける。
  const [q, setQ] = useState(() => (typeof params.q === 'string' ? params.q : ''))
  const [kana, setKana] = useState(() => (KANA.has(params.kana) ? params.kana : 'あ'))
  const query = normalizeWaeiQuery(q)
  const pagingKey = query || `かな:${kana}`
  const [paging, setPaging] = useState(() => ({
    key: pagingKey,
    count: Number.isInteger(params.shown) && params.shown > PAGE ? params.shown : PAGE,
  }))
  const [opened, setOpened] = useState(() => (Array.isArray(params.opened) ? params.opened : []))
  const [phraseDetail, setPhraseDetail] = useState(null)
  const [guideEntryId, setGuideEntryId] = useState(() => (WAEI_ENTRY_BY_ID.has(params.guides) ? params.guides : null))
  const guideEntry = guideEntryId ? WAEI_ENTRY_BY_ID.get(guideEntryId) : null

  const listed = useMemo(() => (query ? searchWaeiDictionary(query) : waeiEntriesByKana(kana)), [query, kana])
  const shown = paging.key === pagingKey ? paging.count : PAGE
  const row = rowOf(kana)

  // 移る前に、いまの見え方を params に残す。戻ると履歴の params ごと戻る。
  const backParams = () => ({ ...params, q, kana, shown, opened, guides: guideEntryId })
  const go = (screen, next) => {
    replaceParams(backParams())
    navigate(screen, next)
  }
  // 使い分けカードの説明の中の英単語は、この画面を通さずに移る。戻ったときも開いたままになるよう、開いたときに残しておく。
  const showGuides = (id) => {
    setGuideEntryId(id)
    replaceParams({ ...backParams(), guides: id })
  }
  const openItem = (item) => {
    if (item.kind === 'word') go('wordDetail', { id: item.id })
    else setPhraseDetail(item.entry)
  }

  // 選んだ1件だけを学ぶ回（英和辞書と同じ）。
  const studyPhrase = (phrase) => go('phraseStudy', {
    source: { type: 'phraseList', ids: [phrase.id], preserveOrder: true },
    size: 1,
    title: phrase.kind === 'syntax' ? '構文' : '熟語',
    returnTo: { screen: 'waeiDictionary', params: backParams() },
  })

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title="和英辞書"
        subtitle={`日本語の見出し${WAEI_ENTRIES.length.toLocaleString()}から、英単語・熟語・構文を引く`}
        color={COLOR}
      />

      <div className="px-4 pt-3">
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3 shadow-card ring-1 ring-sky-100 focus-within:ring-2 focus-within:ring-sky-300">
          <Search size={18} className="shrink-0 text-sky-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="日本語で検索（例: 影響、えいきょう）"
            aria-label="和英辞書で引く日本語"
            data-waei-input
            className="h-12 min-w-0 flex-1 bg-transparent font-bold text-ink outline-none placeholder:font-normal placeholder:text-ink/30"
          />
          {q && (
            <IconButton onClick={() => setQ('')} className="h-8 w-8" aria-label="クリア">
              <Close size={16} />
            </IconButton>
          )}
        </div>

        {query ? (
          <p className="mt-2 px-1 text-xs font-bold text-ink/50" data-waei-count={listed.length}>
            {`「${q.trim()}」に当たる見出し ${listed.length.toLocaleString()}件`}
          </p>
        ) : (
          <div className="mt-2 space-y-1.5">
            <div className="grid grid-cols-10 gap-1" role="group" aria-label="五十音の行">
              {WAEI_KANA_ROWS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setKana(item.chars[0])}
                  aria-pressed={item.id === row.id}
                  aria-label={`${item.id}行`}
                  data-waei-row={item.id}
                  className={cx('min-h-10 rounded-lg text-sm font-extrabold', item.id === row.id ? 'bg-sky-700 text-white' : 'bg-white text-ink/60 ring-1 ring-sky-100')}
                >
                  {item.id}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5" role="group" aria-label={`${row.id}行のかな`}>
              {row.chars.filter((char) => waeiEntriesByKana(char).length > 0).map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => setKana(char)}
                  aria-pressed={char === kana}
                  data-waei-kana={char}
                  className={cx('min-h-10 flex-1 rounded-full text-sm font-extrabold', char === kana ? 'bg-sky-100 text-sky-900 ring-2 ring-sky-400' : 'bg-white text-ink/60 ring-1 ring-sky-100')}
                >
                  {char}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 引く言葉・かなを変えたら、欄ごと作り直して先頭から見せる。 */}
      <div key={pagingKey} className="no-scrollbar mt-2 flex-1 overflow-y-auto px-4 pb-4" data-return-scroll="waei-dictionary">
        {listed.length === 0 ? (
          <div className="px-4 py-12 text-center" data-waei-empty>
            <p className="font-extrabold text-ink/70">{`「${q.trim()}」に当たる見出しはありません`}</p>
            <p className="mt-1 text-sm font-bold text-ink/50">短い言葉や、似た意味の言葉でも引いてみましょう</p>
          </div>
        ) : (
          <div className="space-y-2">
            {listed.slice(0, shown).map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                open={opened.includes(entry.id) || waeiMatchRank(entry, query) === 0}
                onToggle={() => setOpened((ids) => [...ids, entry.id])}
                onOpenItem={openItem}
                onOpenGuides={() => showGuides(entry.id)}
              />
            ))}
            {listed.length > shown && (
              <LoadMoreButton count={shown} onMore={() => setPaging({ key: pagingKey, count: shown + PAGE })}>
                {`続きを表示（残り${(listed.length - shown).toLocaleString()}件）`}
              </LoadMoreButton>
            )}
          </div>
        )}
      </div>

      <PhraseDetailSheet
        phrase={phraseDetail}
        onClose={() => setPhraseDetail(null)}
        navigateTo={go}
        returnTo={{ screen: 'waeiDictionary', params: backParams() }}
        footer={phraseDetail && (
          <Button full onClick={() => studyPhrase(phraseDetail)} data-waei-study-phrase>この項目を暗記</Button>
        )}
      />
      <Sheet open={Boolean(guideEntry)} onClose={() => showGuides(null)} title={guideEntry ? `「${guideEntry.head}」の使い分け` : ''}>
        {guideEntry && (
          <UsageGuideSection
            guides={guideEntry.guides}
            navigateTo={go}
            returnTo={{ screen: 'waeiDictionary', params: backParams() }}
          />
        )}
      </Sheet>
    </div>
  )
}

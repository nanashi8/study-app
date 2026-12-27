import { sentenceSize } from '../lib/englishText.js'
import { useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useScreenParam, useStore, todayIndex } from '../store/useStore.js'
import { readChoice, readText } from '../lib/screenParams.js'
import { wordBookHasSpelling, wordBookLaunchTarget } from '../lib/wordBookLaunch.js'
import { getEtymologyPack } from '../data/vocab.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SubjectSourceText } from '../components/SubjectText.jsx'
import { Button, Card, Chip, EmptyState, cx } from '../components/ui.jsx'
import {
  NOTEBOOK_LIMITS,
  parseNotebookRef,
} from '../lib/learningNotebook.js'
import {
  NOTEBOOK_CATALOG_COUNTS,
  NOTEBOOK_DOMAINS,
  NOTEBOOK_DOMAIN_BY_ID,
  NOTEBOOK_TOTAL_ITEMS,
  isNotebookItemSaved,
  notebookItemProgress,
  notebookLearningSummary,
  notebookRecentItems,
  notebookSavedCounts,
  notebookSavedRefs,
  notebookSetDomainGroups,
  resolveNotebookItem,
  searchNotebookItems,
} from '../lib/learningNotebookCatalog.js'
import {
  ArrowRight,
  Bookmark,
  BookmarkFilled,
  Cards,
  Chart,
  Check,
  ChevronDown,
  ChevronUp,
  Close,
  Gear,
  Lightbulb,
  Plus,
  Search,
} from '../components/Icons.jsx'
import { MAINTENANCE_SRS_BOX } from '../lib/srs.js'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'

const PAGE_SIZE = 40
const readTab = readChoice(['notebook', 'sets', 'history'], 'notebook')
const readFilter = (value) => (FILTERS.some((item) => item.id === value) ? value : 'saved')
const readDomain = (value) => (value === 'all' || NOTEBOOK_DOMAINS.some((item) => item.id === value) ? value : 'all')
const readPaging = (value) => (
  typeof value?.key === 'string' && Number.isInteger(value.count) ? value : null
)
const SESSION_LIMITS = Object.freeze({
  vocab: 20,
  phrases: 20,
  grammar: 10,
  listening: 20,
  dictation: 10,
  etymology: 20,
  kotenVocab: 20,
  kotenGrammar: 20,
  kotenCulture: 12,
  kotenInterpretation: 12,
  kanbunVocab: 20,
  kanbunGrammar: 20,
  kanbunCulture: 12,
  kanbunKundoku: 10,
  kanbunReading: 10,
  socialTerms: 20,
  socialPractice: 10,
  scienceTerms: 20,
  sciencePractice: 10,
})

// 「暗記」で始められる教材。ほかはテストで学ぶ（どの画面の単語帳でも同じ区別）。
const STUDY_DOMAINS = new Set(NOTEBOOK_DOMAINS.filter((domain) => domain.canStudy).map((domain) => domain.id))

const FILTERS = [
  { id: 'saved', label: '保存中' },
  { id: 'due', label: '復習どき' },
  { id: 'studied', label: '学習済み' },
  { id: 'all', label: '全教材' },
]

const dateText = (timestamp) => {
  if (!Number.isFinite(timestamp)) return '日時なし'
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

const tagsFromText = (value) => String(value)
  .split(/[、,，\n]/)
  .map((tag) => tag.trim())
  .filter(Boolean)

function LearningStatus({ progress }) {
  if (!progress.entry) {
    return <span className="text-[10px] font-extrabold text-slate-400">未学習</span>
  }
  if (progress.due) {
    return <span className="text-[10px] font-extrabold text-rose-700">復習どき</span>
  }
  if (progress.box >= MAINTENANCE_SRS_BOX) {
    return <span className="text-[10px] font-extrabold text-indigo-700">維持復習・段階 {progress.box}</span>
  }
  if (progress.box >= 4) {
    return <span className="text-[10px] font-extrabold text-emerald-700">次の復習日を待つ</span>
  }
  return (
    <span className="text-[10px] font-extrabold text-slate-500">
      学習 {progress.attempts}回
    </span>
  )
}

function NotebookItemCard({
  item,
  state,
  day,
  activeSet,
  onToggleSaved,
  onSaveNote,
  onToggleSet,
  onStart,
}) {
  const entry = state.learningNotebook?.entries?.[item.ref]
  const saved = isNotebookItemSaved(state, item.domain, item.id)
  const progress = notebookItemProgress(state, item.domain, item.id, day)
  const inSet = Boolean(activeSet?.refs.includes(item.ref))
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(entry?.note ?? '')
  const [tags, setTags] = useState((entry?.tags ?? []).join('、'))
  const speechText = item.domain === 'vocab'
    ? item.raw.word
    : item.domain === 'phrases'
      ? item.raw.phrase
      : item.domain === 'grammar'
        ? item.raw.sentence?.en
        : null

  useEffect(() => {
    setNote(entry?.note ?? '')
    setTags((entry?.tags ?? []).join('、'))
  }, [item.ref, entry?.updatedAt])

  return (
    <Card className="overflow-hidden rounded-xl border-slate-300 shadow-none" data-notebook-item-ref={item.ref}>
      <div className="p-3">
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => onToggleSaved(item.domain, item.id)}
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${saved ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}
            aria-label={saved ? `${item.title}をノートから外す` : `${item.title}をノートへ保存`}
            aria-pressed={saved}
          >
            {saved ? <BookmarkFilled size={19} /> : <Bookmark size={19} />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className={cx('break-words font-display font-extrabold leading-snug text-slate-950', sentenceSize(item.title, 'text-[15px]'))}>
                <SubjectSourceText source={item.domain}>{item.title}</SubjectSourceText>
              </h3>
              {item.level && <Chip className="px-2 py-0.5 text-[9px]" color={NOTEBOOK_DOMAIN_BY_ID[item.domain].color}>{item.level}</Chip>}
            </div>
            <p className="mt-0.5 break-words text-xs font-bold leading-relaxed text-slate-600"><SubjectSourceText source={item.domain}>{item.subtitle}</SubjectSourceText></p>
            {item.detail && <p className={cx('mt-1 line-clamp-2 font-bold leading-relaxed text-slate-500', sentenceSize(item.detail, 'text-[10px]'))}><SubjectSourceText source={item.domain}>{item.detail}</SubjectSourceText></p>}
          </div>
          {speechText && <SpeakButton text={speechText} size="sm" />}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2.5">
          <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px] font-extrabold text-slate-600">
            {NOTEBOOK_DOMAIN_BY_ID[item.domain].label}
          </span>
          {item.category && (
            <span className="max-w-full truncate rounded-md bg-slate-50 px-2 py-1 text-[9px] font-bold text-slate-500">
              {item.category}
            </span>
          )}
          <LearningStatus progress={progress} />
          {progress.attempts > 0 && (
            <span className="ml-auto text-[10px] font-extrabold tabular-nums text-slate-500">
              正答 {Math.round(progress.accuracy * 100)}%
            </span>
          )}
        </div>

        {(entry?.tags?.length > 0 || entry?.note) && (
          <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2">
            {entry.tags?.length > 0 && (
              <div className="mb-1 flex flex-wrap gap-1">
                {entry.tags.map((tag) => (
                  <span key={tag} className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">#{tag}</span>
                ))}
              </div>
            )}
            {entry.note && <p className="whitespace-pre-wrap text-[11px] font-bold leading-relaxed text-amber-950">{entry.note}</p>}
          </div>
        )}

        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onStart(item.domain, [item], null, STUDY_DOMAINS.has(item.domain) ? 'study' : 'quiz')}
            className="min-h-10 rounded-lg bg-brand-600 px-2 text-[10px] font-extrabold text-white"
          >
            学習する
          </button>
          <button
            type="button"
            onClick={() => setEditing((open) => !open)}
            className="min-h-10 rounded-lg border border-slate-300 bg-white px-2 text-[10px] font-extrabold text-slate-700"
            aria-expanded={editing}
          >
            メモ・タグ
          </button>
          <button
            type="button"
            onClick={() => activeSet && onToggleSet(activeSet.id, item.domain, item.id, !inSet)}
            disabled={!activeSet}
            className={`min-h-10 rounded-lg border px-2 text-[10px] font-extrabold ${inSet ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-700'} disabled:bg-slate-100 disabled:text-slate-400`}
          >
            {inSet ? '単語帳から外す' : '単語帳へ追加'}
          </button>
        </div>
      </div>

      {editing && (
        <div className="space-y-2 border-t border-slate-200 bg-slate-50 p-3" data-notebook-note-editor>
          <label className="block">
            <span className="text-[10px] font-extrabold text-slate-600">自分のメモ（最大{NOTEBOOK_LIMITS.noteLength.toLocaleString()}字）</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={NOTEBOOK_LIMITS.noteLength}
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold leading-relaxed text-slate-900 outline-none focus:border-brand-500"
              placeholder="覚え方、間違えた理由、授業の補足など"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-extrabold text-slate-600">タグ（読点またはカンマ区切り）</span>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 outline-none focus:border-brand-500"
              placeholder="例：入試、苦手、授業ノート"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setEditing(false)}
            >
              キャンセル
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onSaveNote(item.domain, item.id, { note, tags: tagsFromText(tags) })
                setEditing(false)
              }}
            >
              <Check size={15} /> 保存
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}

function ProblemSetCard({
  set,
  position,
  count,
  onUpdate,
  onDelete,
  onMove,
  onMoveSet,
  onRemove,
  onStart,
  onOpenWordList,
  onSelectForEditing,
  selected,
}) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [title, setTitle] = useState(set.title)
  const [description, setDescription] = useState(set.description)
  const groups = useMemo(() => notebookSetDomainGroups(set), [set])

  useEffect(() => {
    setTitle(set.title)
    setDescription(set.description)
  }, [set.title, set.description])

  return (
    <Card className={`overflow-hidden rounded-xl shadow-none ${selected ? 'border-2 border-brand-500' : 'border-slate-300'}`} data-notebook-set-id={set.id}>
      <div className="p-3">
        <div className="flex items-start justify-between gap-3">
          <button type="button" onClick={() => onSelectForEditing(set.id)} className="min-w-0 flex-1 text-left">
            <p className="font-display text-base font-extrabold text-slate-950">{set.title}</p>
            <p className="mt-0.5 text-[10px] font-bold leading-relaxed text-slate-500">
              {set.description || '説明なし'}・{set.refs.length}項目
            </p>
          </button>
          {/* 名前・説明・並び順・項目の順番・削除は、冊ごとの歯車から変える（どの単語帳も同じ）。 */}
          <button
            type="button"
            onClick={() => setEditing((open) => !open)}
            aria-expanded={editing}
            aria-label={`${set.title}の名前と内容を編集`}
            title="名前と内容を編集"
            data-notebook-set-settings
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-300 text-slate-600 active:bg-slate-100"
          >
            <Gear size={18} />
          </button>
        </div>

        {set.refs.length > 0 ? (
          <div className="mt-3 space-y-2">
            {NOTEBOOK_DOMAINS.map((domain) => {
              const items = groups[domain.id]
              if (!items.length) return null
              return (
                <div key={domain.id} className="flex items-center gap-2 rounded-lg bg-slate-50 p-2">
                  <span className="text-base">{domain.emoji}</span>
                  <span className="min-w-0 flex-1 text-[11px] font-extrabold text-slate-700">
                    {domain.label} {items.length}{domain.unit}
                  </span>
                  {domain.id === 'etymology' ? (
                    <button
                      type="button"
                      onClick={() => onStart(domain.id, items, set, 'words')}
                      className="min-h-9 rounded-md bg-brand-600 px-2 text-[9px] font-extrabold text-white"
                    >
                      単語を暗記
                    </button>
                  ) : null}
                  {STUDY_DOMAINS.has(domain.id) && (
                    <button
                      type="button"
                      onClick={() => onStart(domain.id, items, set, 'study')}
                      className="min-h-9 rounded-md border border-brand-200 bg-white px-2 text-[9px] font-extrabold text-brand-700"
                    >
                      {domain.id === 'etymology' ? '語根を暗記' : '暗記'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStart(domain.id, items, set, 'quiz')}
                    className="min-h-9 rounded-md bg-slate-800 px-2 text-[9px] font-extrabold text-white"
                  >
                    {wordBookHasSpelling(domain.id) ? '意味' : 'テスト'}
                  </button>
                  {/* 英単語と熟語・構文は、テストを意味とスペルの2つから選ぶ。 */}
                  {wordBookHasSpelling(domain.id) && (
                    <button
                      type="button"
                      onClick={() => onStart(domain.id, items, set, 'spelling')}
                      className="min-h-9 rounded-md bg-slate-800 px-2 text-[9px] font-extrabold text-white"
                      data-spelling-quiz-entry
                    >
                      スペル
                    </button>
                  )}
                  {/* 英単語は、級の一覧確認と同じ画面で左右スワイプしながら確認できる。 */}
                  {domain.id === 'vocab' && (
                    <button
                      type="button"
                      onClick={() => onOpenWordList(set)}
                      aria-label={`${set.title}の英単語を一覧で確認する`}
                      data-notebook-set-word-list
                      className="min-h-9 rounded-md border border-slate-300 bg-white px-2 text-[9px] font-extrabold text-slate-700"
                    >
                      一覧で確認
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-4 text-center text-[11px] font-bold text-slate-500">
            上の「ノート」タブで、この単語帳を追加先に選んで教材を入れてください。
          </p>
        )}
      </div>

      {editing && (
        <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-3" data-notebook-set-editor>
          <label className="block">
            <span className="text-[10px] font-extrabold text-slate-600">単語帳の名前</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={NOTEBOOK_LIMITS.setTitleLength}
              className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-brand-500"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-extrabold text-slate-600">目的・説明</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={NOTEBOOK_LIMITS.setDescriptionLength}
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-brand-500"
            />
          </label>
          <Button
            full
            size="sm"
            onClick={() => {
              onUpdate(set.id, { title, description })
              setEditing(false)
            }}
          >
            変更を保存
          </Button>

          {/* 単語帳の並び順。単語画面の単語帳・画面下部の単語帳（登録先）の並びも同じ順になる。 */}
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5" data-notebook-set-order>
            <span className="min-w-0 flex-1 text-xs font-extrabold text-slate-700">
              並び順（{count}冊中{position + 1}番目）
            </span>
            <button
              type="button"
              onClick={() => onMoveSet(set.id, 'up')}
              disabled={position === 0}
              aria-label={`${set.title}を1つ上へ`}
              className="grid h-9 w-9 place-items-center rounded-md text-slate-600 disabled:opacity-20"
            >
              <ChevronUp size={17} />
            </button>
            <button
              type="button"
              onClick={() => onMoveSet(set.id, 'down')}
              disabled={position === count - 1}
              aria-label={`${set.title}を1つ下へ`}
              className="grid h-9 w-9 place-items-center rounded-md text-slate-600 disabled:opacity-20"
            >
              <ChevronDown size={17} />
            </button>
          </div>

          {set.refs.length > 0 && (
            <details className="rounded-lg border border-slate-300 bg-white">
              <summary className="min-h-11 cursor-pointer px-3 py-3 text-xs font-extrabold text-slate-700">
                項目の順番・削除を編集（{set.refs.length}項目）
              </summary>
              <div className="divide-y divide-slate-200 border-t border-slate-200">
                {set.refs.map((ref, index) => {
                  const item = resolveNotebookItem(ref)
                  if (!item) return null
                  return (
                    <div key={ref} className="flex items-center gap-1.5 px-2 py-2">
                      <span className="w-6 shrink-0 text-center text-[9px] font-extrabold text-slate-400">{index + 1}</span>
                      <span className={cx('min-w-0 flex-1 truncate font-bold text-slate-700', sentenceSize(item.title, 'text-[11px]'))}><SubjectSourceText source={item.domain}>{item.title}</SubjectSourceText></span>
                      <button
                        type="button"
                        onClick={() => onMove(set.id, ref, 'up')}
                        disabled={index === 0}
                        aria-label={`${item.title}を上へ`}
                        className="grid h-9 w-9 place-items-center rounded-md text-slate-600 disabled:opacity-20"
                      >
                        <ChevronUp size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMove(set.id, ref, 'down')}
                        disabled={index === set.refs.length - 1}
                        aria-label={`${item.title}を下へ`}
                        className="grid h-9 w-9 place-items-center rounded-md text-slate-600 disabled:opacity-20"
                      >
                        <ChevronDown size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = parseNotebookRef(ref)
                          if (parsed) onRemove(set.id, parsed.domain, parsed.itemId)
                        }}
                        aria-label={`${item.title}を単語帳から外す`}
                        className="grid h-9 w-9 place-items-center rounded-md text-rose-600"
                      >
                        <Close size={17} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </details>
          )}

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-10 w-full rounded-lg text-xs font-extrabold text-rose-700"
            >
              この単語帳を削除
            </button>
          ) : (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
              <p className="text-xs font-extrabold text-rose-900">「{set.title}」を削除しますか？ 教材のメモと学習履歴は残ります。</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(false)}>戻る</Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(set.id)}>削除</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

function HistoryPanel({ state, day, onOpenProgress, onOpenDictionary }) {
  const summary = useMemo(() => notebookLearningSummary(state, day), [state, day])
  const recent = useMemo(() => notebookRecentItems(state, { limit: 80, day }), [state, day])
  const sessions = state.learningNotebook.sessions ?? []

  return (
    <div className="space-y-4" data-notebook-history>
      <section>
        <div className="mb-2 px-1">
          <h2 className="font-display text-base font-extrabold text-slate-950">コンテンツの記録</h2>
          <p className="text-[10px] font-bold text-slate-500">正解・不正解と「覚えた／まだ」をまとめて表示</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {NOTEBOOK_DOMAINS.map((domain) => {
            const item = summary.domains[domain.id]
            return (
              <div key={domain.id} className="rounded-lg border border-slate-300 bg-white p-2.5">
                <div className="flex items-center gap-2">
                  <span>{domain.emoji}</span>
                  <span className="text-[11px] font-extrabold text-slate-800">{domain.label}</span>
                </div>
                <p className="mt-1 font-display text-lg font-extrabold text-slate-950">{item.studied.toLocaleString()}<span className="ml-1 text-[9px] text-slate-500">項目</span></p>
                <p className="text-[9px] font-bold text-slate-500">回答 {item.attempts.toLocaleString()}回・今日の復習 {item.due}</p>
              </div>
            )
          })}
        </div>
      </section>

      {sessions.length > 0 && (
        <section>
          <div className="mb-2 px-1">
            <h2 className="font-display text-base font-extrabold text-slate-950">単語帳の利用履歴</h2>
            <p className="text-[10px] font-bold text-slate-500">単語帳から始めた学習</p>
          </div>
          <div className="space-y-1.5">
            {sessions.slice(0, 12).map((session) => {
              const domain = NOTEBOOK_DOMAIN_BY_ID[session.domain]
              return (
                <div key={session.id} className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                  <span>{domain.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-extrabold text-slate-800">{session.setTitle || '個別学習'}</p>
                    <p className="text-[9px] font-bold text-slate-500">{domain.label}・{session.mode === 'study' ? '暗記' : 'テスト'}・{session.count}項目</p>
                  </div>
                  <span className="text-[9px] font-extrabold text-slate-400">{dateText(session.startedAt)}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 px-1">
          <h2 className="font-display text-base font-extrabold text-slate-950">最近学習した項目</h2>
          <p className="text-[10px] font-bold text-slate-500">最近答えた順・最大80項目</p>
        </div>
        {recent.length ? (
          <div className="space-y-1.5">
            {recent.map(({ item, progress }) => (
              <div key={item.ref} className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                <span>{NOTEBOOK_DOMAIN_BY_ID[item.domain].emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className={cx('truncate font-extrabold text-slate-800', sentenceSize(item.title, 'text-[11px]'))}><SubjectSourceText source={item.domain}>{item.title}</SubjectSourceText></p>
                  <p className="truncate text-[9px] font-bold text-slate-500"><SubjectSourceText source={item.domain}>{item.subtitle}</SubjectSourceText></p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[10px] font-extrabold tabular-nums text-slate-700">
                    {progress.correct}/{progress.attempts}
                  </p>
                  <p className={`text-[9px] font-extrabold ${progress.due ? 'text-rose-700' : 'text-slate-400'}`}>
                    {progress.due ? '復習どき' : dateText(progress.lastAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="📝" title="まだ学習記録がありません">
            ノートや単語帳から学習すると、コンテンツごとの正誤と復習時期がここへ集まります。
          </EmptyState>
        )}
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={onOpenDictionary}><Search size={15} /> 辞書履歴</Button>
        <Button variant="secondary" size="sm" onClick={onOpenProgress}><Chart size={15} /> すべての記録</Button>
      </div>
    </div>
  )
}

export function MyListScreen() {
  const navigate = useStore((state) => state.navigate)
  const toggleNotebookItem = useStore((state) => state.toggleNotebookItem)
  const updateNotebookItem = useStore((state) => state.updateNotebookItem)
  const createNotebookSet = useStore((state) => state.createNotebookSet)
  const updateNotebookSet = useStore((state) => state.updateNotebookSet)
  const deleteNotebookSet = useStore((state) => state.deleteNotebookSet)
  const setNotebookSetItem = useStore((state) => state.setNotebookSetItem)
  const moveNotebookSetItem = useStore((state) => state.moveNotebookSetItem)
  const moveNotebookSet = useStore((state) => state.moveNotebookSet)
  const recordNotebookSetLaunch = useStore((state) => state.recordNotebookSetLaunch)
  const selectNotebookSet = useStore((state) => state.selectNotebookSet)
  const state = useStore(useShallow((current) => ({
    srs: current.srs,
    etymologySrs: current.etymologySrs,
    kotenSrs: current.kotenSrs,
    kotenGrammarSrs: current.kotenGrammarSrs,
    kotenCultureSrs: current.kotenCultureSrs,
    kotenInterpretationSrs: current.kotenInterpretationSrs,
    kanbunVocabSrs: current.kanbunVocabSrs,
    kanbunGrammarSrs: current.kanbunGrammarSrs,
    kanbunCultureSrs: current.kanbunCultureSrs,
    kanbunKundokuSrs: current.kanbunKundokuSrs,
    kanbunReadingSrs: current.kanbunReadingSrs,
    myGrammarList: current.myGrammarList,
    learningNotebook: current.learningNotebook,
  })))
  // 各コンテンツの単語帳から「一覧で確認」で来たときは、単語帳タブでその冊を選んでおく。
  // タブ・絞り込み・表示件数・選んだ冊は params に置き、項目から戻ったときも同じ見え方から続ける。
  const [tab, setTab] = useScreenParam('tab', readTab)
  const [domain, setDomain] = useScreenParam('domain', readDomain)
  const [filter, setFilter] = useScreenParam('filter', readFilter)
  const [query, setQuery] = useScreenParam('query', readText)
  const [paging, setPaging] = useScreenParam('shown', readPaging)
  const [storedSetId, setActiveSetId] = useScreenParam('setId', readText)
  const activeSetId = state.learningNotebook.sets.some((set) => set.id === storedSetId)
    ? storedSetId
    : state.learningNotebook.sets[0]?.id ?? ''
  const [newSetOpen, setNewSetOpen] = useState(false)
  const [newSetTitle, setNewSetTitle] = useState('')
  const [newSetDescription, setNewSetDescription] = useState('')
  const day = todayIndex()

  // 表示件数は、絞り込みの組ごとに持つ（絞り込みを変えたら先頭の件数に戻す）。
  const pagingKey = [domain, filter, query].join('\u001f')
  const visible = paging?.key === pagingKey ? paging.count : PAGE_SIZE

  const savedRefs = useMemo(() => notebookSavedRefs(state), [state])
  const savedRefSet = useMemo(() => new Set(savedRefs), [savedRefs])
  const savedCounts = useMemo(() => notebookSavedCounts(state), [state])
  const activeSet = state.learningNotebook.sets.find((set) => set.id === activeSetId) ?? null

  const filteredItems = useMemo(() => {
    const domains = domain === 'all' ? NOTEBOOK_DOMAINS.map((item) => item.id) : [domain]
    const items = domains.flatMap((domainId) => searchNotebookItems(domainId, query))
    const selected = items.filter((item) => {
      if (filter === 'saved') return savedRefSet.has(item.ref)
      const progress = notebookItemProgress(state, item.domain, item.id, day)
      if (filter === 'due') return progress.due
      if (filter === 'studied') return Boolean(progress.entry)
      return true
    })
    if (filter === 'due') {
      selected.sort((a, b) => {
        const aProgress = notebookItemProgress(state, a.domain, a.id, day)
        const bProgress = notebookItemProgress(state, b.domain, b.id, day)
        return (aProgress.entry?.due ?? day) - (bProgress.entry?.due ?? day)
          || aProgress.box - bProgress.box
      })
    }
    return selected
  }, [day, domain, filter, query, savedRefSet, state])

  const startDomain = (domainId, sourceItems, set = null, requestedMode = 'quiz') => {
    const limit = SESSION_LIMITS[domainId] ?? 20
    const items = [...sourceItems]
      .sort((a, b) => {
        const aProgress = notebookItemProgress(state, domainId, a.id, day)
        const bProgress = notebookItemProgress(state, domainId, b.id, day)
        const rank = (progress) => progress.due ? 0 : !progress.entry ? 1 : 2
        return rank(aProgress) - rank(bProgress) || aProgress.box - bProgress.box
      })
      .slice(0, limit)
    const ids = items.map((item) => item.id)
    if (!ids.length) return
    const meta = NOTEBOOK_DOMAIN_BY_ID[domainId]
    // 語源は「語根そのもの」と「紐づく英単語」の2通りで学べる。words は後者。
    const mode = domainId === 'etymology' && requestedMode === 'words'
      ? 'words'
      : requestedMode === 'study' && STUDY_DOMAINS.has(domainId)
        ? 'study'
        : requestedMode === 'spelling' && wordBookHasSpelling(domainId) ? 'spelling' : 'quiz'
    const title = set?.title ?? `${meta.label}・マイノート`
    if (set) {
      // 使っている単語帳を登録先にする。学習中のカードの単語帳ボタンで、その単語帳から外せる（2026-12-15）。
      selectNotebookSet(set.id)
      recordNotebookSetLaunch({
        setId: set.id,
        setTitle: set.title,
        domain: domainId,
        mode: mode === 'words' ? 'study' : mode === 'spelling' ? 'quiz' : mode,
        count: ids.length,
      })
    }

    // 語源は、語根そのものに加えて「紐づく英単語」を暗記することもできる。
    if (domainId === 'etymology' && mode === 'words') {
      const wordIds = [...new Set(ids.flatMap(
        (id) => getEtymologyPack(id)?.studyIds ?? [],
      ))]
      if (!wordIds.length) {
        navigate('roots')
        return
      }
      navigate('vocabStudy', {
        source: { type: 'deck', ids: wordIds },
        title: `${title}の単語`,
        mode: 'study',
        size: Math.min(SESSION_LIMITS.etymology, wordIds.length),
        returnTo: { screen: 'myList', params: {} },
      })
      return
    }
    // ほかの教材は、各コンテンツの単語帳と同じ行き先で、選んだ数だけを1回分として出す。
    const target = wordBookLaunchTarget(domainId, mode, ids, {
      title,
      returnTo: { screen: 'myList', params: {} },
    })
    if (target) navigate(target.screen, { ...target.params, size: ids.length })
  }

  const createSet = () => {
    const setId = createNotebookSet(newSetTitle, newSetDescription)
    if (!setId) return
    setActiveSetId(setId)
    setNewSetTitle('')
    setNewSetDescription('')
    setNewSetOpen(false)
  }

  return (
    <div className="pb-6" data-learning-notebook-screen>
      <ScreenHeader
        title="マイ学習ノート"
        subtitle={`全${NOTEBOOK_TOTAL_ITEMS.toLocaleString()}項目のコンテンツを自分用に整理`}
      />

      <div className="space-y-4 px-3.5">
        <section className="overflow-hidden rounded-xl border-2 border-slate-700 bg-white" data-learning-notebook-summary>
          <div className="bg-slate-800 px-4 py-3 text-white">
            <p className="text-[9px] font-extrabold text-slate-300">自分の学習ノート</p>
            <div className="mt-1">
              <p className="font-display text-lg font-extrabold">保存・メモ・単語帳・学習記録</p>
            </div>
          </div>
          {/* 数字には「何を数えたか」を名前と単位で添える。 */}
          <div className="grid grid-cols-2 divide-x divide-slate-200 text-center" data-learning-notebook-counts>
            {[
              ['しおりで保存した教材', savedRefs.length, '件'],
              ['作った単語帳', state.learningNotebook.sets.length, '冊'],
            ].map(([label, value, unit]) => (
              <div key={label} className="px-2 py-2.5">
                <p className="font-display text-lg font-extrabold tabular-nums text-slate-950">
                  {value.toLocaleString()}<span className="ml-0.5 text-[10px] text-slate-500">{unit}</span>
                </p>
                <p className="text-[10px] font-extrabold text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-3 rounded-xl border border-slate-300 bg-slate-100 p-1" role="tablist" aria-label="マイ学習ノートの機能">
          {[
            ['notebook', 'ノート'],
            ['sets', '単語帳'],
            ['history', '履歴'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-10 rounded-lg text-xs font-extrabold ${tab === id ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'notebook' && (
          <div className="space-y-3" data-notebook-library>
            <div className="-mx-3.5 overflow-x-auto px-3.5 pb-1">
              <div className="flex min-w-max gap-2">
                <button
                  type="button"
                  onClick={() => setDomain('all')}
                  className={`min-h-14 min-w-24 rounded-xl border px-3 text-left ${domain === 'all' ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                >
                  <span className="block text-[11px] font-extrabold">すべて</span>
                  <span className="block text-[9px] font-bold opacity-70">保存 {savedRefs.length} / 全 {NOTEBOOK_TOTAL_ITEMS.toLocaleString()}</span>
                </button>
                {NOTEBOOK_DOMAINS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDomain(item.id)}
                    className={`min-h-14 min-w-28 rounded-xl border px-3 text-left ${domain === item.id ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                  >
                    <span className="block text-[11px] font-extrabold">{item.emoji} {item.label}</span>
                    <span className="block text-[9px] font-bold opacity-70">保存 {savedCounts[item.id]} / 全 {NOTEBOOK_CATALOG_COUNTS[item.id].toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="relative block">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Search size={17} /></span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm font-bold text-slate-900 outline-none focus:border-brand-500"
                placeholder={`${domain === 'all' ? 'すべてのコンテンツ' : NOTEBOOK_DOMAIN_BY_ID[domain].label}を見出し・意味・本文から検索`}
                aria-label="ノート教材を検索"
              />
            </label>

            <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`min-h-10 rounded-lg px-1 text-[10px] font-extrabold ${filter === item.id ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-3">
              <div className="flex items-center gap-2">
                <Cards size={17} className="text-brand-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-slate-800">追加先の単語帳</p>
                  <p className="truncate text-[9px] font-bold text-slate-500">各教材の「単語帳へ追加」で入れる</p>
                </div>
                {state.learningNotebook.sets.length ? (
                  <select
                    value={activeSetId}
                    onChange={(event) => setActiveSetId(event.target.value)}
                    className="h-10 max-w-[45%] rounded-lg border border-slate-300 bg-white px-2 text-[10px] font-extrabold text-slate-700"
                    aria-label="追加先の単語帳"
                  >
                    {state.learningNotebook.sets.map((set) => <option key={set.id} value={set.id}>{set.title}</option>)}
                  </select>
                ) : (
                  <button type="button" onClick={() => { setTab('sets'); setNewSetOpen(true) }} className="min-h-10 rounded-lg bg-brand-600 px-3 text-[10px] font-extrabold text-white">
                    作成する
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-extrabold text-slate-700">該当 {filteredItems.length.toLocaleString()}項目</p>
              {query && <button type="button" onClick={() => setQuery('')} className="text-[10px] font-extrabold text-brand-700">検索を消す</button>}
            </div>

            {filteredItems.length ? (
              <div className="space-y-2.5">
                {filteredItems.slice(0, visible).map((item) => (
                  <NotebookItemCard
                    key={item.ref}
                    item={item}
                    state={state}
                    day={day}
                    activeSet={activeSet}
                    onToggleSaved={toggleNotebookItem}
                    onSaveNote={updateNotebookItem}
                    onToggleSet={setNotebookSetItem}
                    onStart={startDomain}
                  />
                ))}
                {visible < filteredItems.length && (
                  <LoadMoreButton count={visible} onMore={() => setPaging({ key: pagingKey, count: visible + PAGE_SIZE })}>
                    さらに {Math.min(PAGE_SIZE, filteredItems.length - visible)}項目を表示
                  </LoadMoreButton>
                )}
              </div>
            ) : (
              <EmptyState icon="📚" title="この条件の項目はありません">
                {filter === 'saved'
                  ? '「全教材」に切り替えて検索し、しおりを押すと自分のノートへ保存できます。'
                  : '分野・検索語・表示条件を変えてください。'}
              </EmptyState>
            )}

            <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
              <Button variant="secondary" size="sm" onClick={() => navigate('vocabCamera')}>📷 教科書OCR</Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('myGrammar')}><Lightbulb size={15} /> 英作文の文法</Button>
            </div>
          </div>
        )}

        {tab === 'sets' && (
          <div className="space-y-3" data-notebook-workbooks>
            <div className="rounded-xl border border-slate-300 bg-white p-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-100 text-brand-700"><Plus size={19} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900">単語帳を作る</p>
                  <p className="text-[10px] font-bold leading-relaxed text-slate-500">英単語・熟語・文法などを1冊にまとめ、コンテンツごとの形式で学習</p>
                </div>
                <button type="button" onClick={() => setNewSetOpen((open) => !open)} className="min-h-10 rounded-lg bg-brand-600 px-3 text-[10px] font-extrabold text-white">
                  新規
                </button>
              </div>
              {newSetOpen && (
                <div className="mt-3 space-y-2 border-t border-slate-200 pt-3" data-new-notebook-set>
                  <input
                    value={newSetTitle}
                    onChange={(event) => setNewSetTitle(event.target.value)}
                    maxLength={NOTEBOOK_LIMITS.setTitleLength}
                    className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm font-bold outline-none focus:border-brand-500"
                    placeholder="単語帳の名前（例：定期テスト直前）"
                    aria-label="新しい単語帳の名前"
                  />
                  <textarea
                    value={newSetDescription}
                    onChange={(event) => setNewSetDescription(event.target.value)}
                    maxLength={NOTEBOOK_LIMITS.setDescriptionLength}
                    rows={2}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold outline-none focus:border-brand-500"
                    placeholder="目的や使い方（任意）"
                    aria-label="新しい単語帳の説明"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setNewSetOpen(false)}>キャンセル</Button>
                    <Button size="sm" disabled={!newSetTitle.trim()} onClick={createSet}>作成</Button>
                  </div>
                </div>
              )}
            </div>

            {state.learningNotebook.sets.length ? (
              <div className="space-y-2.5">
                {state.learningNotebook.sets.map((set, position, sets) => (
                  <ProblemSetCard
                    key={set.id}
                    set={set}
                    position={position}
                    count={sets.length}
                    selected={set.id === activeSetId}
                    onSelectForEditing={setActiveSetId}
                    onUpdate={updateNotebookSet}
                    onDelete={deleteNotebookSet}
                    onMove={moveNotebookSetItem}
                    onMoveSet={moveNotebookSet}
                    onRemove={(setId, domainId, itemId) => setNotebookSetItem(setId, domainId, itemId, false)}
                    onStart={startDomain}
                    onOpenWordList={(target) => {
                      selectNotebookSet(target.id)
                      navigate('vocabDecks', { wordBookId: target.id })
                    }}
                  />
                ))}
              </div>
            ) : (
              <EmptyState icon="🗂️" title="まだ単語帳がありません">
                単語帳を作ったあと、「ノート」タブで追加先に選ぶと、教材を集められます。
              </EmptyState>
            )}

            <p className="rounded-xl bg-slate-100 px-3 py-3 text-[10px] font-bold leading-relaxed text-slate-600">
              1冊に最大{NOTEBOOK_LIMITS.itemsPerSet}項目、最大{NOTEBOOK_LIMITS.sets}冊。学習を始めると、復習どきと未学習から10〜20項目を出します。
            </p>
          </div>
        )}

        {tab === 'history' && (
          <HistoryPanel
            state={state}
            day={day}
            onOpenDictionary={() => navigate('vocabSearch')}
            onOpenProgress={() => navigate('progress')}
          />
        )}

        <button
          type="button"
          onClick={() => navigate('myLearning')}
          className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 text-left"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-700"><Chart size={17} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-extrabold text-slate-800">教材ごとの学習記録</span>
            <span className="block text-[10px] font-bold text-slate-500">長文・英作文・数学を含む学習済み項目</span>
          </span>
          <ArrowRight size={17} className="text-slate-400" />
        </button>
      </div>
    </div>
  )
}

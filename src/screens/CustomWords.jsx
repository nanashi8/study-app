import { spellingQuizParams } from '../lib/spellingQuiz.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useScreenParam, useStore } from '../store/useStore.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { CustomCardForm, NEW_CATEGORY_OPTION } from '../components/CustomCardForm.jsx'
import {
  CustomCategoryBlock,
  CustomCategorySheet,
  CustomEntryCard,
  categoryCaption,
} from '../components/CustomCardItems.jsx'
import { CustomEditBar, MergeEntriesSheet, MoveEntriesSheet } from '../components/CustomCardEdit.jsx'
import { CustomCardPhotoView } from '../components/CustomCardPhoto.jsx'
import { activeNotebookSetId } from '../lib/learningNotebook.js'
import { Button, Card, EmptyState, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, Check, Close, Download, Gear, Plus, Search, Upload } from '../components/Icons.jsx'
import {
  CUSTOM_CARD_LIMITS,
  CUSTOM_CARD_TEMPLATES,
  CUSTOM_SUBJECT_BY_ID,
  CUSTOM_SUBJECT_IDS,
  DEFAULT_CATEGORY_ID,
  ENGLISH_TEMPLATE_ID,
  cardSearchText,
  customCategoryChoices,
  categoryTitle,
  currentTemplateId,
  customCategoryGroups,
  defaultTemplateFor,
  findCustomCategory,
  subjectCategoryId,
} from '../lib/customCards.js'
import { CUSTOM_WORD_LIMITS } from '../lib/customWords.js'
import { entryKey, parseEntryKey, splitEntryKeys } from '../lib/customCardsEdit.js'
import {
  carryEntryValues,
  emptyEntryValues,
  entryValuesFromCard,
  entryValuesFromWord,
  missingEntryFields,
} from '../lib/customEntryForm.js'
import {
  customLibraryCounts,
  customLibraryFileName,
  customLibraryFileText,
  parseCustomLibraryFile,
} from '../lib/customLibrary.js'
import {
  customCardsCsvFileName,
  customCardsCsvSample,
  customCardsCsvText,
  decodeTableFile,
  parseCustomCardsTable,
} from '../lib/customCardsCsv.js'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'

// 自作カード（これまでの自作単語を広げたもの）。テンプレートを選んでカードを登録し、
// 分類（既存の教科、または自分で作ったカテゴリー）ごとに暗記・テストする。
// 見え方は params で決める（戻るで前の見え方へ帰れるように、見え方を変えるときは navigate で積む）。
//   subject  … 教科のアプリから開いたときの教科。その教科と、その教科に表示するカテゴリーだけを出す。
//   category … 分類1つのカードの一覧。「編集」でカードを選び、書き換える・別の分類へ移す・1枚に統合する・削除ができる。
//   mergedFrom … カテゴリーの統合でこの分類へまとめたとき（{ title, count }）。一覧の上に知らせを出す。
//   form     … 登録欄（{ kind, id } なら書き換え、{ template, category } なら新しく作る）。
//              新しく作るときは、登録しても登録欄のまま、同じ分類・テンプレートで次のカードを続けて入れられる。
//   draft    … 英和辞書から渡された語（英単語のテンプレートで登録欄を開く）。
//   view     … 'file' ならファイルの書き出し・読み込み。'photo' なら写真から作る（category・template はその分類・テンプレートで始める）。

const IMPORT_MESSAGE = {
  broken: 'JSONとして読めないファイルです。書き出したファイルをそのまま選んでください。',
  other: 'この画面で書き出したファイルではありません。',
  empty: '登録できるカードが入っていませんでした。',
}

const readSubject = (value) => (CUSTOM_SUBJECT_IDS.includes(value) ? value : null)

function useCustomLibrary() {
  return useStore(useShallow((state) => ({
    words: state.customWords,
    cards: state.customCards,
    categories: state.customCategories,
  })))
}

/** 教科から開いたときの見出しの前につける名前（「社会の」）。 */
const scopeTitle = (subject, title) => (subject ? `${CUSTOM_SUBJECT_BY_ID[subject].label}の${title}` : title)

// ── 分類の一覧（最初の見え方） ────────────────────────────────

function CategoryListView({ subject }) {
  const library = useCustomLibrary()
  const navigate = useStore((state) => state.navigate)
  const [sheet, setSheet] = useState(null)
  const [notice, setNotice] = useState('')
  const groups = customCategoryGroups(library, { subject })
  const base = subject ? { subject } : {}

  const openForm = (form) => navigate('customWords', { ...base, form })
  const startStudy = useStartStudy(subject, base)

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title={scopeTitle(subject, '自作カード')}
        subtitle="テンプレートを選んで登録し、教科・カテゴリーごとに暗記・テストする"
      />
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-return-scroll="custom-words" data-custom-words-home={subject ?? 'all'}>
        <div className="space-y-2">
          <Button
            full
            onClick={() => openForm(subject ? { category: subjectCategoryId(subject) } : {})}
            data-custom-word-add
          >
            <Plus size={17} /> カードを作る
          </Button>
          <Button
            full
            size="sm"
            variant="secondary"
            onClick={() => navigate('customWords', { ...base, view: 'photo', ...(subject ? { category: subjectCategoryId(subject) } : {}) })}
            data-custom-photo-open
          >
            <span aria-hidden="true">📷</span> 写真から作る
          </Button>
          <Button
            full
            size="sm"
            variant="secondary"
            onClick={() => setSheet({ category: null })}
            disabled={library.categories.length >= CUSTOM_CARD_LIMITS.categories}
            data-custom-category-add
          >
            <Plus size={16} /> カテゴリーを作る
          </Button>
        </div>

        {notice && (
          <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-extrabold leading-relaxed text-emerald-800" role="status" data-custom-edit-notice>
            {notice}
          </p>
        )}

        {groups.length === 0 ? (
          <EmptyState icon="✍️" title="まだ自作カードはありません">
            {'「カードを作る」でテンプレートを選んで登録すると、ここで教科・カテゴリーごとに暗記・テストできます。'}
            {'教科を選んだカードは、その教科のアプリにも出ます。'}
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {groups.map((group) => (
              <li key={group.category.id} data-return-row={group.category.id}>
                <CustomCategoryBlock
                  group={group}
                  onStudy={startStudy}
                  onOpen={(category) => navigate('customWords', { ...base, category: category.id })}
                  onCreate={(category) => openForm({ category: category.id })}
                  onPhoto={(category) => navigate('customWords', { ...base, view: 'photo', category: category.id })}
                  onSettings={group.category.kind === 'custom' ? (category) => setSheet({ category }) : null}
                />
              </li>
            ))}
          </ul>
        )}

        {!subject && (
          <p className="px-1 text-[11px] font-bold leading-relaxed text-ink/45">
            {'教科（英語・古典・漢文・数学・社会・理科）を選んで登録したカードは、その教科のアプリのホームの「自作カード」にも出ます。'}
          </p>
        )}

        <button
          type="button"
          onClick={() => navigate('customWords', { ...base, view: 'file' })}
          className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-white px-4 text-left text-sm font-extrabold text-ink/70 shadow-card"
          data-custom-words-file-open
        >
          {'カードの一覧をファイルで編集（Excel・テキストエディタ）'}
          <ArrowRight size={17} className="shrink-0 text-ink/30" />
        </button>
      </div>

      {sheet && (
        <CustomCategorySheet
          key={sheet.category?.id ?? 'new'}
          open
          category={sheet.category}
          defaultSubject={subject}
          cardCount={sheet.category
            ? library.words.filter((word) => word.category === sheet.category.id).length
              + library.cards.filter((card) => card.category === sheet.category.id).length
            : 0}
          isFirst={library.categories[0]?.id === sheet.category?.id}
          isLast={library.categories.at(-1)?.id === sheet.category?.id}
          onClose={() => setSheet(null)}
          onMerged={(result) => setNotice(
            `「${sheet.category.title}」のカード${result.movedCount}枚を「${categoryTitle(useStore.getState().customCategories, result.category)}」へまとめました。`,
          )}
        />
      )}
    </div>
  )
}

/** 分類のカードを暗記・テストで始める。英単語のカードは英単語の暗記・テスト、ほかは自作カードの暗記・テスト。 */
function useStartStudy(subject, returnParams) {
  const navigate = useStore((state) => state.navigate)
  return (group, kind, mode) => {
    const returnTo = { screen: 'customWords', params: returnParams }
    const title = group.category.title
    if (kind === 'word') {
      const ids = group.words.map((word) => word.id)
      if (!ids.length) return
      // 枚数はカード上部の「1回のカード数」に任せる。ここで頭打ちにしない。
      // mode は study（暗記）・quiz（意味のテスト）・spelling（スペルのテスト）。
      navigate(mode === 'study' ? 'vocabStudy' : 'vocabQuiz', {
        source: { type: 'mylist', ids },
        title,
        mode: mode === 'study' ? 'study' : 'quiz',
        ...(mode === 'spelling' ? spellingQuizParams() : {}),
        returnTo,
      })
      return
    }
    const ids = group.cards.map((card) => card.id)
    if (!ids.length) return
    navigate(mode === 'study' ? 'customCardStudy' : 'customCardQuiz', {
      ids,
      title,
      ...(subject ? { subject } : {}),
      returnTo,
    })
  }
}

// ── 分類1つのカード ─────────────────────────────────────

function CategoryView({ subject, categoryId, mergedFrom }) {
  const library = useCustomLibrary()
  const srs = useStore((state) => state.srs)
  const cardSrs = useStore((state) => state.customCardSrs)
  const navigate = useStore((state) => state.navigate)
  const replaceParams = useStore((state) => state.replaceParams)
  const deleteCustomWord = useStore((state) => state.deleteCustomWord)
  const deleteCustomCard = useStore((state) => state.deleteCustomCard)
  const deleteCustomEntries = useStore((state) => state.deleteCustomEntries)
  const moveCustomEntries = useStore((state) => state.moveCustomEntries)
  const [sheet, setSheet] = useState(false)
  const [query, setQuery] = useState('')
  // 数千枚あっても画面が重くならないよう、一覧は100枚ずつ出す（しぼり込み・全選択は全件が対象）。
  // 出した枚数は画面の見え方（params）に持つので、101枚目より先の行から詳細・編集へ行って戻っても、その行まで描いて元の位置に戻る。
  const [shownCount, setShownCount] = useScreenParam('shown', readShownCount)
  // 編集：選んだカードの鍵（entryKey）を選んだ順に持つ。操作は、しぼり込みで見えているカードにだけ行う。
  const [editing, setEditing] = useState(false)
  const [selectedKeys, setSelectedKeys] = useState([])
  const [editSheet, setEditSheet] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [notice, setNotice] = useState(() => (
    mergedFrom?.title ? `「${mergedFrom.title}」のカード${mergedFrom.count ?? 0}枚を、ここへまとめました。` : ''
  ))
  // まとめた知らせは1度だけ出す（ほかの画面から戻ったときにまた出さないよう、見え方から外す）。
  useEffect(() => {
    if (!mergedFrom) return
    const params = { ...useStore.getState().params }
    delete params.mergedFrom
    replaceParams(params)
  }, [mergedFrom, replaceParams])
  const base = subject ? { subject } : {}
  const startStudy = useStartStudy(subject, { ...base, category: categoryId })
  const category = findCustomCategory(library.categories, categoryId)

  if (!category) {
    return (
      <div className="flex h-full flex-col">
        <ScreenHeader title="自作カード" />
        <p className="p-8 text-center text-sm font-bold text-ink/50">このカテゴリーは消されました。</p>
      </div>
    )
  }

  const group = {
    category,
    words: library.words.filter((word) => word.category === category.id),
    cards: library.cards.filter((card) => card.category === category.id),
  }
  const normalized = query.trim().toLocaleLowerCase('ja')
  const matches = (text) => !normalized || text.toLocaleLowerCase('ja').includes(normalized)
  // 新しく登録したものから並べる。
  const entries = [
    ...group.words.map((word) => ({ kind: 'word', entry: word, text: [word.word, word.meanings.join(' '), word.note, word.example?.en ?? '', word.example?.ja ?? ''].join(' ') })),
    ...group.cards.map((card) => ({ kind: 'card', entry: card, text: cardSearchText(card) })),
  ]
    .filter((item) => matches(item.text))
    .sort((a, b) => (b.entry.createdAt ?? 0) - (a.entry.createdAt ?? 0))
  const total = group.words.length + group.cards.length
  const categoryIndex = library.categories.findIndex((item) => item.id === category.id)

  const visibleKeys = entries.map(({ kind, entry }) => entryKey(kind, entry.id))
  const visibleKeySet = new Set(visibleKeys)
  const selectedVisible = selectedKeys.filter((key) => visibleKeySet.has(key))
  const selectedVisibleSet = new Set(selectedVisible)
  const selectedItems = selectedVisible
    .map((key) => {
      const parsed = parseEntryKey(key)
      const entry = parsed?.kind === 'word'
        ? group.words.find((word) => word.id === parsed.id)
        : group.cards.find((card) => card.id === parsed?.id)
      return entry ? { kind: parsed.kind, entry } : null
    })
    .filter(Boolean)
  const allSelected = visibleKeys.length > 0 && visibleKeys.every((key) => selectedVisibleSet.has(key))
  const finishEditing = () => {
    setEditing(false)
    setSelectedKeys([])
    setEditSheet(null)
    setConfirmDelete(false)
  }
  const toggleSelect = (kind, entry) => {
    const key = entryKey(kind, entry.id)
    setConfirmDelete(false)
    setSelectedKeys((keys) => (keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key]))
  }
  const moveSelected = (target) => {
    const result = moveCustomEntries({ ...splitEntryKeys(selectedVisible), category: target })
    if (result.status !== 'moved') return
    setNotice(`${result.movedCount}枚を「${categoryTitle(useStore.getState().customCategories, target)}」へ移しました。`)
    finishEditing()
  }
  const deleteSelected = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    const result = deleteCustomEntries(splitEntryKeys(selectedVisible))
    setNotice(`${result.deletedCount}枚を消しました。`)
    finishEditing()
  }
  const editSelected = () => {
    const [item] = selectedItems
    if (item) navigate('customWords', { ...base, form: { kind: item.kind, id: item.entry.id } })
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title={category.title}
        subtitle={categoryCaption(category)}
        right={category.kind === 'custom' ? (
          <IconButton onClick={() => setSheet(true)} aria-label={`カテゴリー「${category.title}」の設定`} data-custom-category-settings={category.id}>
            <Gear size={22} />
          </IconButton>
        ) : null}
      />
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-return-scroll="custom-words" data-custom-category-view={category.id}>
        <CustomCategoryBlock
          group={group}
          onStudy={startStudy}
          onCreate={() => navigate('customWords', { ...base, form: { category: category.id } })}
          onPhoto={() => navigate('customWords', { ...base, view: 'photo', category: category.id })}
        />

        {notice && (
          <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-extrabold leading-relaxed text-emerald-800" role="status" data-custom-edit-notice>
            {notice}
          </p>
        )}

        {total > 0 && (
          <div className="flex items-stretch gap-2">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm">
              <Search size={18} className="shrink-0 text-ink/35" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setShownCount(ENTRY_PAGE_SIZE)
                }}
                placeholder="用語・意味・解説で探す"
                aria-label={`${category.title}のカードを探す`}
                className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:text-ink/30"
                data-custom-category-search
              />
            </label>
            <button
              type="button"
              onClick={() => {
                if (editing) {
                  finishEditing()
                  return
                }
                setNotice('')
                setEditing(true)
              }}
              aria-pressed={editing}
              className={cx(
                'min-h-11 shrink-0 rounded-2xl px-4 text-sm font-extrabold shadow-sm',
                editing ? 'bg-brand-600 text-white' : 'bg-white text-brand-700',
              )}
              data-custom-edit-toggle
            >
              {editing ? '終わる' : '編集'}
            </button>
          </div>
        )}

        {editing && (
          <p className="px-1 text-[11px] font-bold leading-relaxed text-ink/50" data-custom-edit-hint>
            {'カードを押して選び、下の欄で書き換える・別の分類へ移す・1枚に統合する・削除ができます。'}
            {'統合できるのは、同じテンプレートのカードどうしです。'}
          </p>
        )}

        {total > 0 && entries.length === 0 && (
          <p className="rounded-2xl bg-white p-5 text-center text-sm font-bold text-ink/45 shadow-card">一致するカードがありません。</p>
        )}
        <ul className="space-y-2" data-custom-entry-list>
          {entries.slice(0, shownCount).map(({ kind, entry }) => (
            <li key={entry.id} data-return-row={entry.id}>
              <CustomEntryCard
                kind={kind}
                entry={entry}
                srsEntry={kind === 'word' ? srs[entry.id] : cardSrs[entry.id]}
                mode={editing ? 'select' : 'list'}
                selected={selectedVisibleSet.has(entryKey(kind, entry.id))}
                onToggleSelect={toggleSelect}
                onEdit={(editKind, target) => navigate('customWords', { ...base, form: { kind: editKind, id: target.id } })}
                onDelete={(deleteKind, id) => (deleteKind === 'word' ? deleteCustomWord(id) : deleteCustomCard(id))}
                onOpenWord={(id) => navigate('wordDetail', { id })}
              />
            </li>
          ))}
        </ul>
        {entries.length > shownCount && (
          <LoadMoreButton size="sm" count={shownCount} onMore={() => setShownCount((count) => count + ENTRY_PAGE_SIZE)} data-custom-entry-more>
            {`さらに${Math.min(ENTRY_PAGE_SIZE, entries.length - shownCount)}枚を表示（${shownCount}/${entries.length}枚）`}
          </LoadMoreButton>
        )}
      </div>

      {editing && (
        <CustomEditBar
          count={selectedVisible.length}
          visibleCount={visibleKeys.length}
          allSelected={allSelected}
          onToggleAll={() => {
            setConfirmDelete(false)
            setSelectedKeys(allSelected ? [] : visibleKeys)
          }}
          onEdit={editSelected}
          onMove={() => setEditSheet('move')}
          onMerge={() => setEditSheet('merge')}
          onDelete={deleteSelected}
          confirmDelete={confirmDelete}
        />
      )}

      {editSheet === 'move' && (
        <MoveEntriesSheet
          open
          count={selectedVisible.length}
          currentCategory={category.id}
          onClose={() => setEditSheet(null)}
          onMove={moveSelected}
        />
      )}
      {editSheet === 'merge' && (
        <MergeEntriesSheet
          open
          selected={selectedItems}
          onClose={() => setEditSheet(null)}
          onMerged={({ title, count }) => {
            setNotice(`${count}枚を「${title}」の1枚に統合しました。`)
            finishEditing()
          }}
        />
      )}

      {sheet && category.kind === 'custom' && (
        <CustomCategorySheet
          open
          category={category}
          cardCount={total}
          isFirst={categoryIndex === 0}
          isLast={categoryIndex === library.categories.length - 1}
          onClose={() => setSheet(false)}
          onMerged={(result) => replaceParams({
            ...base,
            category: result.category,
            mergedFrom: { title: category.title, count: result.movedCount },
          })}
        />
      )}
    </div>
  )
}

// ── 登録欄 ──────────────────────────────────────────

function initialForm({ form, draftWord, subject, library }) {
  if (form?.id && form.kind === 'word') {
    const word = library.words.find((item) => item.id === form.id)
    if (word) return { template: ENGLISH_TEMPLATE_ID, values: entryValuesFromWord(word), category: word.category, previous: { kind: 'word', id: word.id } }
  }
  if (form?.id && form.kind === 'card') {
    const card = library.cards.find((item) => item.id === form.id)
    if (card) return { template: currentTemplateId(card.template), values: entryValuesFromCard(card), category: card.category, previous: { kind: 'card', id: card.id } }
  }
  const requested = customCategoryChoices(library.categories).some((choice) => choice.id === form?.category) ? form.category : null
  const category = requested ?? (draftWord ? DEFAULT_CATEGORY_ID : subject ? subjectCategoryId(subject) : DEFAULT_CATEGORY_ID)
  const template = draftWord ? ENGLISH_TEMPLATE_ID : form?.template ?? defaultTemplateFor(library.categories, category)
  return {
    template,
    values: { ...emptyEntryValues(), front: draftWord.slice(0, CUSTOM_WORD_LIMITS.word) },
    category,
    previous: null,
  }
}

function EntryFormView({ subject, form, draftWord }) {
  const library = useCustomLibrary()
  const { wordBookSets, activeBookId } = useStore(useShallow((state) => ({
    wordBookSets: state.learningNotebook.sets,
    // 登録と同時に入れる単語帳は、はじめは単語帳ボタンの登録先（画面下部の「単語帳」で選んだ冊）。
    activeBookId: activeNotebookSetId(state.learningNotebook),
  })))
  const saveCustomEntry = useStore((state) => state.saveCustomEntry)
  const saveCustomCategory = useStore((state) => state.saveCustomCategory)
  const setNotebookSetItem = useStore((state) => state.setNotebookSetItem)
  const back = useStore((state) => state.back)
  const navigate = useStore((state) => state.navigate)
  const [initial] = useState(() => initialForm({ form, draftWord, subject, library }))
  const [template, setTemplate] = useState(initial.template)
  const [templateTouched, setTemplateTouched] = useState(Boolean(initial.previous || form?.template))
  const [values, setValues] = useState(initial.values)
  const [category, setCategory] = useState(initial.category)
  const [newCategoryTitle, setNewCategoryTitle] = useState('')
  const [addToBookId, setAddToBookId] = useState(null)
  const [error, setError] = useState('')
  // この登録欄で続けて登録したカード（最後の1枚の名前と分類）。登録したら欄を空にして次を入れる。
  const [saved, setSaved] = useState(null)
  const fieldsRef = useRef(null)
  const editing = Boolean(initial.previous)
  const fromDictionary = Boolean(draftWord)
  const bookId = addToBookId ?? activeBookId ?? ''

  const changeTemplate = (next) => {
    setValues((current) => carryEntryValues(current, template, next))
    setTemplate(next)
    setTemplateTouched(true)
  }
  const changeCategory = (next) => {
    setCategory(next)
    // テンプレートをまだ選んでいなければ、分類の最初のテンプレートに合わせる。
    if (!templateTouched && next !== NEW_CATEGORY_OPTION) {
      const nextTemplate = defaultTemplateFor(library.categories, next)
      setValues((current) => carryEntryValues(current, template, nextTemplate))
      setTemplate(nextTemplate)
    }
  }

  const submit = () => {
    const missing = missingEntryFields(template, values)
    if (missing.length) {
      setError(`${missing.join('と')}を入れてください。`)
      return
    }
    let categoryId = category
    if (category === NEW_CATEGORY_OPTION) {
      const created = saveCustomCategory({ title: newCategoryTitle, subject, template })
      if (created.status !== 'saved') {
        setError(created.status === 'full'
          ? `カテゴリーは${CUSTOM_CARD_LIMITS.categories}個までです。`
          : '新しいカテゴリーの名前を入れてください。')
        return
      }
      categoryId = created.id
      setCategory(created.id)
    }
    const result = saveCustomEntry({ template, category: categoryId, values, previous: initial.previous })
    if (result.status === 'invalid') {
      setError('必須の欄を入れてください。')
      return
    }
    if (result.status === 'full') {
      setError(template === ENGLISH_TEMPLATE_ID
        ? `英単語のカードは${CUSTOM_WORD_LIMITS.words}語までです。使わないカードを消すとまた足せます。`
        : `カードは${CUSTOM_CARD_LIMITS.cards}枚までです。使わないカードを消すとまた足せます。`)
      return
    }
    if (!editing && bookId) setNotebookSetItem(bookId, result.kind === 'word' ? 'vocab' : 'customCards', result.id, true)
    setError('')
    // 書き換え（1枚を直す）と、辞書から来た登録（引いていた語と、登録した語が出る）は、終わったら元の画面へ戻す。
    if (editing || fromDictionary) {
      back()
      return
    }
    // 新しく作るときは登録欄のまま。分類・テンプレート・入れる単語帳（英単語は級・分野も）はそのままに、欄を空にして
    // 最初の欄にカーソルを置く（キーボードは出たまま、次のカードを打ち始められる）。
    setSaved({ title: values.front.trim(), category: categoryId, count: (saved?.count ?? 0) + 1 })
    setValues({ ...emptyEntryValues(), level: values.level, field: values.field })
    setNewCategoryTitle('')
    const first = fieldsRef.current?.querySelector('input[data-custom-card-input], textarea[data-custom-card-input]')
    first?.focus({ preventScroll: true })
    fieldsRef.current?.scrollIntoView({ block: 'start' })
  }

  // 登録した分類の今のカードの枚数（英単語のカードとほかのカード）。
  const savedTotal = saved
    ? library.words.filter((word) => word.category === saved.category).length
      + library.cards.filter((card) => card.category === saved.category).length
    : 0
  const savedNotice = saved
    ? `「${saved.title}」を登録しました（${categoryTitle(library.categories, saved.category)}：${savedTotal}枚）。続けて次のカードを入れられます。`
    : ''

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={editing ? 'カードを書き換える' : 'カードを作る'} subtitle={scopeTitle(subject, '自作カード')} compact />
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {!editing && !fromDictionary && (
          <button
            type="button"
            onClick={() => navigate('customWords', {
              ...(subject ? { subject } : {}),
              view: 'photo',
              ...(category !== NEW_CATEGORY_OPTION ? { category } : {}),
              template,
            })}
            className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-white px-4 text-left text-sm font-extrabold text-brand-700 shadow-card"
            data-custom-form-photo
          >
            <span><span aria-hidden="true">📷 </span>{'写真の文字からまとめて作る'}</span>
            <ArrowRight size={17} className="shrink-0 text-brand-400" />
          </button>
        )}
        {fromDictionary && (
          <p
            className="rounded-2xl bg-amber-50 px-4 py-3 text-xs font-extrabold leading-relaxed text-amber-900"
            data-custom-word-from-dictionary
          >
            {`英和辞書にない「${draftWord}」を、英単語のカードとして登録します。意味を入れて登録すると、辞書の画面へ戻ります。`}
          </p>
        )}
        <CustomCardForm
          template={template}
          onTemplateChange={changeTemplate}
          values={values}
          onValuesChange={setValues}
          category={category}
          onCategoryChange={changeCategory}
          categories={library.categories}
          newCategoryTitle={newCategoryTitle}
          onNewCategoryTitleChange={setNewCategoryTitle}
          books={wordBookSets}
          bookId={bookId}
          onBookChange={setAddToBookId}
          editing={editing}
          error={error}
          notice={savedNotice}
          fieldsRef={fieldsRef}
        />
      </div>
      {/* キーボードが出ている間も、この欄はキーボードのすぐ上に置く（lib/safeArea.js の data-keyboard-actions）。 */}
      <div className="shrink-0 border-t border-slate-200 bg-white/95 p-3 backdrop-blur" data-custom-card-form-actions data-keyboard-actions>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => back()} data-custom-word-cancel>
            {saved ? <><Check size={15} /> 終わる</> : <><Close size={15} /> やめる</>}
          </Button>
          {/* 押しても打っている欄からカーソルを外さない（キーボードを閉じずに次のカードへ）。 */}
          <Button onMouseDown={(event) => event.preventDefault()} onClick={submit} data-custom-word-save>
            <Check size={15} /> {editing ? '書き換える' : '登録する'}
          </Button>
        </div>
      </div>
    </div>
  )
}

const ENTRY_PAGE_SIZE = 100
function readShownCount(value) {
  return Number.isInteger(value) && value > ENTRY_PAGE_SIZE ? value : ENTRY_PAGE_SIZE
}

// ── ファイルで編集する（CSV：Excel・テキストエディタ）・まるごと保存する（JSON） ─────────────

// 端末へファイルを保存する（ダウンロード先のフォルダ）。
function saveFile(text, name, type) {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  URL.revokeObjectURL(url)
}

// 表（CSV）の列の書き方。読み込む前に確かめられるよう、ファイルの画面に並べる。
const TABLE_GUIDE = [
  ['分類（教科・カテゴリー）', '英語・古典・漢文・数学・社会・理科か、自分のカテゴリーの名前。ない名前のカテゴリーは読み込むときに作ります。空なら英語（教科から開いたときはその教科）'],
  ['テンプレート', `${CUSTOM_CARD_TEMPLATES.map((template) => template.label).join('・')}のどれか。空なら分類の最初のテンプレート`],
  ['表・裏', '用語・問題・単語と、意味・答え。どの行にも必ず書きます'],
  ['品詞', '英単語は名詞・動詞・形容詞・副詞・前置詞・接続詞・代名詞のどれか'],
  ['級・分野（英単語）', '級は「準2級」のように書きます。分野は登録の画面の分野の名前'],
  ['派生語・類義語など（英単語）', '「famous（有名な）；well-known（よく知られた）」のように、語（意味）を「；」で区切ります'],
  ['ほかの意味（英単語）', '「名詞：人気者」のように、品詞：意味を「；」で区切ります'],
  ['Excel で保存するとき', '「ファイル形式」は「CSV UTF-8（コンマ区切り）」を選びます。「CSV」だと、発音記号・①などの記号・絵文字・一部の漢字が「_」に変わります'],
  ['数字や日付に見える欄', '「1-2」「007」のような欄は ="1-2" の形で書き出すので、Excel で開いてもそのままの文字です。Excel で新しく打つときは、先頭に「\'」を付けると日付や数になりません'],
  ['カテゴリーの設定', 'カテゴリーの教科・最初のテンプレートは、専用の2列に書きます。カードのないカテゴリーは、分類（とこの2列）だけの行になります'],
  ['区切りと括弧', '語の区切りは「；」。括弧の中の「；」は区切りになりません。区切りや括弧を文字として使うときは前に「\\」を付けます'],
  ['上限', `英単語のカードは${CUSTOM_WORD_LIMITS.words}語、カードは${CUSTOM_CARD_LIMITS.cards}枚、カテゴリーは${CUSTOM_CARD_LIMITS.categories}個まで。欄の長さや個数の上限を超えた中身は読まず、行の番号つきで知らせます`],
  ['ID', '書き出したカードの ID。消さずに読み込むと同じカードを書き換えます（暗記・テストの記録が残ります）。テンプレートを英単語とほかの間で変えると、元のカードは新しいカードに置き換わります。新しい行は空のまま'],
]

function FileView({ subject }) {
  const library = useCustomLibrary()
  const importCustomLibrary = useStore((state) => state.importCustomLibrary)
  const [fileNotice, setFileNotice] = useState('')
  const [pending, setPending] = useState(null)
  const [pasted, setPasted] = useState('')
  const [pasteOpen, setPasteOpen] = useState(false)
  const tableInput = useRef(null)
  const jsonInput = useRef(null)
  const counts = customLibraryCounts(library)
  const hasCards = Boolean(counts.words || counts.cards)

  const readTable = (text, name, encoding = 'utf-8') => {
    const parsed = parseCustomCardsTable(text, { categories: library.categories, subject, encoding, library })
    if (parsed.status !== 'ok') {
      setPending(null)
      setFileNotice(parsed.errors.length
        ? `カードになる行がありませんでした。${parsed.errors.map((error) => `${error.line}行目：${error.message}`).join('。')}`
        : 'カードになる行がありませんでした。1行目に列の名前、2行目からカードを書きます。')
      return
    }
    setFileNotice('')
    setPending({ kind: 'table', name, ...parsed })
  }

  const openTableFile = async (file) => {
    setPending(null)
    if (!file) return
    const decoded = decodeTableFile(await file.arrayBuffer())
    readTable(decoded.text, file.name, decoded.encoding)
  }

  const openJsonFile = async (file) => {
    setPending(null)
    if (!file) return
    const parsed = parseCustomLibraryFile(await file.text())
    if (parsed.status !== 'ok') {
      setFileNotice(IMPORT_MESSAGE[parsed.status] ?? '読み込めませんでした。')
      return
    }
    setFileNotice('')
    setPending({ kind: 'json', name: file.name, library: parsed.library, errors: [], warnings: [], newCategories: [], skipped: parsed.skipped ?? 0 })
  }

  const applyImport = (mode) => {
    const result = importCustomLibrary(pending.library, mode, { replaces: pending.replaces ?? [] })
    setPending(null)
    setPasted('')
    setPasteOpen(false)
    setFileNotice(
      mode === 'replace'
        ? `${result.addedCount}枚のカードに入れ替えました。`
          + (result.skippedCount ? `${result.skippedCount}枚は上限を超えるため入りませんでした。` : '')
        : `${result.addedCount}枚を足し、${result.updatedCount}枚を書き換えました。`
          + (result.replacedCount ? `テンプレートが変わった${result.replacedCount}枚を置き換えました。` : '')
          + (result.categoryCount ? `カテゴリーを${result.categoryCount}個作りました。` : '')
          + (result.skippedCount ? `${result.skippedCount}枚は上限を超えるため見送りました。` : ''),
    )
  }

  const pendingCounts = pending ? customLibraryCounts(pending.library) : null

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="カードの一覧をファイルで編集" subtitle={scopeTitle(subject, '自作カード')} compact />
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-custom-words-file>
        <Card className="p-4" data-custom-cards-table>
          <h2 className="font-display text-base font-extrabold text-ink">Excel・テキストエディタで編集する</h2>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
            {'カードの一覧を、1行が1枚のCSVファイルにします。'}
            {'Excel やテキストエディタで直したり、一から作ったりしたファイルを読み込むと、カードになります。'}
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2">
            <Button
              full
              size="sm"
              onClick={() => {
                saveFile(customCardsCsvText(library), customCardsCsvFileName(), 'text/csv;charset=utf-8')
                setFileNotice(`英単語のカード${counts.words}語・カード${counts.cards}枚をCSVで書き出しました。`)
              }}
              disabled={!hasCards}
              data-custom-cards-csv-export
            >
              <Download size={16} /> {'カードの一覧をCSVで書き出す'}
            </Button>
            <Button
              full
              size="sm"
              variant="secondary"
              onClick={() => {
                saveFile(customCardsCsvSample(), customCardsCsvFileName(Date.now(), true), 'text/csv;charset=utf-8')
                setFileNotice('見本のCSVを保存しました。見本の行を書き換えて読み込むと、カードになります。')
              }}
              data-custom-cards-csv-sample
            >
              <Download size={16} /> {'見本のCSVを保存（一から作るとき）'}
            </Button>
            <input
              ref={tableInput}
              type="file"
              accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
              data-custom-cards-csv-input
              onChange={(event) => {
                openTableFile(event.target.files?.[0])
                event.target.value = ''
              }}
              className="hidden"
            />
            <Button full size="sm" variant="secondary" onClick={() => tableInput.current?.click()} data-custom-cards-csv-open>
              <Upload size={16} /> {'CSV・テキストのファイルを読み込む'}
            </Button>
            <Button full size="sm" variant="secondary" onClick={() => setPasteOpen((open) => !open)} aria-expanded={pasteOpen} data-custom-cards-paste-open>
              {'表を貼り付けて読み込む'}
            </Button>
          </div>
          {pasteOpen && (
            <div className="mt-2.5 space-y-2" data-custom-cards-paste>
              <p className="text-[11px] font-bold leading-relaxed text-ink/50">
                {'Excel でえらんでコピーした表や、カンマ・タブで区切った文を貼り付けます。1行目が列の名前でないときは、「表・裏・解説」の順に読みます。'}
              </p>
              <textarea
                value={pasted}
                onChange={(event) => setPasted(event.target.value)}
                rows={6}
                placeholder={'例：\nphotosynthesis\t光合成\nrespiration\t呼吸'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold leading-relaxed text-ink outline-none focus:border-brand-500"
                data-custom-cards-paste-input
              />
              <Button full size="sm" onClick={() => readTable(pasted, '貼り付けた表')} disabled={!pasted.trim()} data-custom-cards-paste-read>
                {'貼り付けた表を読み込む'}
              </Button>
            </div>
          )}
          <details className="mt-3 rounded-xl bg-slate-50 px-3 py-2" data-custom-cards-table-guide>
            <summary className="min-h-10 cursor-pointer py-2 text-xs font-extrabold text-ink/65">{'列の書き方'}</summary>
            <dl className="space-y-1.5 pb-1">
              {TABLE_GUIDE.map(([name, text]) => (
                <div key={name}>
                  <dt className="text-[11px] font-extrabold text-ink/70">{name}</dt>
                  <dd className="text-[11px] font-bold leading-relaxed text-ink/50">{text}</dd>
                </div>
              ))}
            </dl>
          </details>
        </Card>

        <Card className="p-4" data-custom-cards-json>
          <h2 className="font-display text-base font-extrabold text-ink">まるごと保存する</h2>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
            {'カード・カテゴリー（表示する教科・最初のテンプレートも）をそのままJSONファイルにします。端末を替えるときに使います。'}
            {'以前の自作単語のファイルも読み込めます。'}
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2">
            <Button
              full
              size="sm"
              variant="secondary"
              onClick={() => {
                saveFile(customLibraryFileText(library), customLibraryFileName(), 'application/json')
                setFileNotice(`英単語のカード${counts.words}語・カード${counts.cards}枚・カテゴリー${counts.categories}個を書き出しました。`)
              }}
              disabled={!counts.words && !counts.cards && !counts.categories}
            >
              <Download size={16} /> {'JSONファイルで保存'}
            </Button>
            <input
              ref={jsonInput}
              type="file"
              accept="application/json,.json"
              data-custom-words-file-input
              onChange={(event) => {
                openJsonFile(event.target.files?.[0])
                event.target.value = ''
              }}
              className="hidden"
            />
            <Button full size="sm" variant="secondary" onClick={() => jsonInput.current?.click()}>
              <Upload size={16} /> {'JSONファイルを読み込む'}
            </Button>
          </div>
        </Card>

        {pending && (
          <Card className="p-4" data-custom-words-import-choice>
            <p className="text-sm font-extrabold text-ink">
              {`${pending.name}から、英単語のカード${pendingCounts.words}語・カード${pendingCounts.cards}枚を読み込みました。`}
              {pending.kind === 'table' && pending.rowCount ? `（表は${pending.rowCount}行）` : ''}
            </p>
            {pending.newCategories.length > 0 && (
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60" data-custom-cards-import-new-categories>
                {`新しく作るカテゴリー：${pending.newCategories.join('・')}`}
              </p>
            )}
            {(pending.notices ?? []).map((notice) => (
              <p key={notice} className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-extrabold leading-relaxed text-amber-800" data-custom-cards-import-notice>
                {notice}
              </p>
            ))}
            {pending.skipped > 0 && (
              <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-extrabold leading-relaxed text-rose-700" data-custom-cards-import-skipped>
                {`ファイルの${pending.skipped}件は、単語や意味が空・上限（英単語${CUSTOM_WORD_LIMITS.words}語・カード${CUSTOM_CARD_LIMITS.cards}枚）を超えるため読めませんでした。`}
              </p>
            )}
            {pending.errors.length > 0 && (
              <div className="mt-2 rounded-lg bg-rose-50 px-3 py-2" data-custom-cards-import-errors>
                <p className="text-xs font-extrabold text-rose-700">{`読めなかった行（${pending.errors.length}行）`}</p>
                <ul className="mt-1 space-y-0.5">
                  {pending.errors.slice(0, 20).map((error) => (
                    <li key={`${error.line}-${error.message}`} className="text-[11px] font-bold leading-relaxed text-rose-800">{`${error.line}行目：${error.message}`}</li>
                  ))}
                  {pending.errors.length > 20 && (
                    <li className="text-[11px] font-bold leading-relaxed text-rose-800">{`ほか${pending.errors.length - 20}行`}</li>
                  )}
                </ul>
              </div>
            )}
            {pending.warnings.length > 0 && (
              <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2" data-custom-cards-import-warnings>
                <p className="text-xs font-extrabold text-amber-800">{`読み込みで変えた・読まなかった所（${pending.warnings.length}件）`}</p>
                <ul className="mt-1 space-y-0.5">
                  {pending.warnings.slice(0, 20).map((warning) => (
                    <li key={`${warning.line}-${warning.message}`} className="text-[11px] font-bold leading-relaxed text-amber-900">{`${warning.line}行目：${warning.message}`}</li>
                  ))}
                  {pending.warnings.length > 20 && (
                    <li className="text-[11px] font-bold leading-relaxed text-amber-900">{`ほか${pending.warnings.length - 20}件`}</li>
                  )}
                </ul>
              </div>
            )}
            <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55">
              {`いまのカード${counts.words + counts.cards}枚にどう反映しますか。`}
              {'足す・書き換えるは、ID の同じカードを書き換えて、ほかを足します。まるごと入れ替えるは、いまのカードとカテゴリーを、このファイルの中身だけにします。'}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <Button size="sm" onClick={() => applyImport('merge')} data-custom-cards-import-merge>
                足す・書き換える
              </Button>
              <Button size="sm" variant="danger" onClick={() => applyImport('replace')} data-custom-cards-import-replace>
                まるごと入れ替える
              </Button>
            </div>
            <Button full size="sm" variant="secondary" className="mt-2" onClick={() => setPending(null)}>
              やめる
            </Button>
          </Card>
        )}

        {fileNotice && (
          <p className="rounded-2xl bg-brand-50 px-4 py-3 text-xs font-extrabold leading-relaxed text-brand-700" data-custom-words-file-notice>
            {fileNotice}
          </p>
        )}

        <p className="px-1 text-[11px] font-bold leading-relaxed text-ink/45">
          {'自作カードはこの端末に保存されます。'}
          {'進捗コード・QRにも入りますが、カードが多いとQRに収まらないことがあります。'}
          {'端末を替えるときや、まとめて直したいときはファイルを使ってください。'}
        </p>
      </div>
    </div>
  )
}

export function CustomWordsScreen() {
  const params = useStore((state) => state.params)
  const subject = readSubject(params.subject)
  // 英和辞書で見つからなかった語から来たときは、その語を入れた英単語の登録欄から始める。
  const draftWord = typeof params.draft?.word === 'string' ? params.draft.word : ''
  const formKey = useMemo(() => JSON.stringify(params.form ?? null) + draftWord, [params.form, draftWord])

  if (params.form || draftWord) {
    return <EntryFormView key={formKey} subject={subject} form={params.form ?? null} draftWord={draftWord} />
  }
  if (params.view === 'photo') {
    return (
      <CustomCardPhotoView
        key={JSON.stringify([params.category ?? null, params.template ?? null])}
        subject={subject}
        categoryId={typeof params.category === 'string' ? params.category : null}
        templateId={typeof params.template === 'string' ? params.template : null}
      />
    )
  }
  if (params.view === 'file') return <FileView subject={subject} />
  if (typeof params.category === 'string') {
    return <CategoryView key={params.category} subject={subject} categoryId={params.category} mergedFrom={params.mergedFrom ?? null} />
  }
  return <CategoryListView subject={subject} />
}

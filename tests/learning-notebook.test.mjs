import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MY_WORDS_SET_ID,
  NOTEBOOK_DOMAIN_IDS,
  NOTEBOOK_LIMITS,
  createLearningNotebook,
  createNotebookSet,
  KANBUN_SAVED_SET_ID,
  KOTEN_SAVED_SET_ID,
  foldLegacyMyWords,
  foldLegacySavedLists,
  moveNotebookSetItem,
  normalizeLearningNotebook,
  notebookRef,
  parseNotebookRef,
  recordNotebookSetLaunch,
  setNotebookItemSaved,
  setNotebookSetItem,
  updateNotebookItem,
  updateNotebookSet,
} from '../src/lib/learningNotebook.js'
import {
  NOTEBOOK_CATALOG_COUNTS,
  NOTEBOOK_TOTAL_ITEMS,
  isNotebookItemSaved,
  notebookItemProgress,
  notebookRecentItems,
  notebookSavedCounts,
  notebookSavedRefs,
  notebookSetDomainGroups,
  resolveNotebookItem,
  searchNotebookItems,
} from '../src/lib/learningNotebookCatalog.js'
import {
  PERSISTED_PROGRESS_FIELDS,
  buildPayload,
  decodeProgress,
  encodeProgress,
  selectProgressState,
} from '../src/lib/progressCode.js'
import { progressStateFromCloud } from '../src/lib/cloudSync.js'
import { progressStateFromPayload, useStore } from '../src/store/useStore.js'
import {
  learningContentPlanEntry,
  updateLearningContentPlan,
} from '../src/lib/learningContentPlan.js'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

test('マイ学習ノートは英語・古典・漢文・国語の語彙・社会・理科の20教材・全44,052項目と自作カードを安定IDで解決する', () => {
  assert.deepEqual(NOTEBOOK_DOMAIN_IDS, [
    'vocab',
    'phrases',
    'grammar',
    'listening',
    'dictation',
    'etymology',
    'kotenVocab',
    'kotenGrammar',
    'kotenCulture',
    'kotenInterpretation',
    'kanbunVocab',
    'kanbunGrammar',
    'kanbunCulture',
    'kanbunKundoku',
    'kanbunReading',
    'kokugoVocab',
    'socialTerms',
    'socialPractice',
    'scienceTerms',
    'sciencePractice',
    'customCards',
  ])
  assert.deepEqual(NOTEBOOK_CATALOG_COUNTS, {
    // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
    vocab: 8929 + ADDED_HEADWORDS,
    phrases: 2348,
    grammar: 4487 + 1270 + 420,
    listening: 160 + 50,
    dictation: 140,
    etymology: 340,
    kotenVocab: 612,
    kotenGrammar: 130,
    kotenCulture: 56,
    kotenInterpretation: 96,
    kanbunVocab: 293,
    kanbunGrammar: 131,
    kanbunCulture: 95,
    kanbunKundoku: 60,
    kanbunReading: 60,
    // 2026-12-11、国語の語彙（公開した分野、いまは漢字の書き1,006語）を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
    kokugoVocab: 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354,
    // 社会は 2026-11-04 に地理総合・歴史総合を充実させ、地理探究・日本史探究を加えた（語句 1,216→2,633・演習 1,044→2,190）。
    socialTerms: 2633 + 2255 + 2 + 240 + 250 + 46 + 44,
    // 2026-11-28、中学の入試の段に実際の公立高校入試をもとにした問題（社会986・理科1012）を足した。
    // 2026-12-01、資料ごとに設問を2つ以上にするため、選ぶ設問567問を足した（requests/2026-12-01-material-sets.json）。
    // 2026-12-04、高校の社会4冊に共通テストの形の資料を読む問題1,112問を足した（requests/2026-12-04-high-school-common-test-100.json）。
    socialPractice: 2190 + 986 + 580 + 986 + 580 + 567 + 1112 + 263 + 261 + 31 + 21,
    // 2026-12-03、理科に入試の形の問題409問と語句76語を足した（requests/2026-12-02-choice-match-science-100.json）。
    // 2026-12-04、高校の物理の冊（語句468語・問題512問）と化学の冊（語句480語・問題512問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
    scienceTerms: 502 + 76 + 17 + 468 + 480 + 11,
    sciencePractice: 396 + 1012 + 409 + 39 + 512 + 512 + 143 + 147 + 4,
    // 自作カードは利用者が作るので、固定の件数には入れない（引き当ては登録したカードから）。
    customCards: 0,
  })
  // 2026-11-28、中学の入試の段の問題1998問を足して 23426 から 25424 になった（requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、中学の社会に文で書く問題580問と語句2,255語を足して 25424 から 28259 になった（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、中学の社会の全58単元に資料を読む問題986問・資料を読んで書く問題580問と語句2語を足して 28259 から 29827 になった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため、選ぶ設問567問を足して 29827 から 30394 になった（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、理科に入試の形の問題409問と語句76語を足して 30394 から 30879 になった（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の問題39問と語句17語を足して 30935。
  // 2026-12-04、高校の物理の冊の語句468語・問題512問を足して 31915、化学の冊の語句480語・問題512問を足して 32907（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊に資料を読む問題1,112問を足して 34019。同じ日、地理総合・歴史総合を共通テストの範囲を網羅するように広げ、語句240語・問題263問を足して 34522。同じ日、地理探究・日本史探究も広げ、語句250語・問題261問を足して 35033。物理に問題143問を足して 35176、化学に問題147問を足して 35323（requests/2026-12-04-high-school-common-test-expand.json）。
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語）（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-26、入試をもとにした文法・語法の問題1,270問を足した（requests/2026-12-26-grammar-exam-questions.json）。
  assert.equal(NOTEBOOK_TOTAL_ITEMS, 60 + 50 + 80 + 420 + 1270 + 23426 + 1998 + 580 + 2255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 240 + 263 + 250 + 261 + 143 + 147 + 35 + 57 + 65 + 89 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + ADDED_HEADWORDS + 3)

  for (const [domain, count] of Object.entries(NOTEBOOK_CATALOG_COUNTS)) {
    if (domain === 'customCards') continue
    assert.ok(count > 0, domain)
    const results = searchNotebookItems(domain, '')
    assert.equal(results.length, count, domain)
    assert.ok(results.every((item) => resolveNotebookItem(item.ref)?.id === item.id), domain)
  }
  assert.equal(
    resolveNotebookItem('etymology:root:port')?.id,
    'root:port',
  )
})

test('ノート参照・メモ・タグは上限と不正値を正規化し、コロン入り教材IDを保つ', () => {
  const ref = notebookRef('etymology', 'formula:root-fer:different')
  assert.equal(ref, 'etymology:formula:root-fer:different')
  assert.deepEqual(parseNotebookRef(ref), {
    domain: 'etymology',
    itemId: 'formula:root-fer:different',
  })
  assert.equal(notebookRef('unknown', 'x'), null)

  const note = 'a'.repeat(NOTEBOOK_LIMITS.noteLength + 50)
  let notebook = updateNotebookItem(createLearningNotebook(), 'phrases', 'idm_get_up', {
    note,
    tags: [' 重要 ', '重要', '', ...Array.from({ length: 20 }, (_, index) => `tag-${index}`)],
  }, 100)
  const entry = notebook.entries['phrases:idm_get_up']
  assert.equal(entry.saved, true)
  assert.equal(entry.note.length, NOTEBOOK_LIMITS.noteLength)
  assert.equal(entry.tags[0], '重要')
  assert.equal(entry.tags.length, NOTEBOOK_LIMITS.tagsPerItem)

  notebook = setNotebookItemSaved(notebook, 'phrases', 'idm_get_up', false, 200)
  assert.equal(notebook.entries['phrases:idm_get_up'].saved, false)
  assert.equal(notebook.entries['phrases:idm_get_up'].note.length, NOTEBOOK_LIMITS.noteLength)

  const normalized = normalizeLearningNotebook({
    entries: {
      bad: { saved: true },
      'vocab:book': { saved: true, tags: ['基礎'] },
    },
    sets: [{ id: 'x', title: '  基礎問題集  ', refs: ['bad', 'vocab:book', 'vocab:book'] }],
  })
  assert.deepEqual(Object.keys(normalized.entries), ['vocab:book'])
  assert.deepEqual(normalized.sets[0].refs, ['vocab:book'])
  assert.equal(normalized.sets[0].title, '基礎問題集')
})

test('自作問題集は作成・説明編集・分野混在・追加削除・並べ替え・起動履歴を保持する', () => {
  const created = createNotebookSet(createLearningNotebook(), '入試前チェック', {
    description: '8分野から選ぶ',
    timestamp: 1000,
    randomPart: 'fixed',
  })
  assert.ok(created.setId)
  let notebook = created.notebook
  notebook = setNotebookSetItem(notebook, created.setId, 'vocab', 'book', true, 1010)
  notebook = setNotebookSetItem(notebook, created.setId, 'grammar', 'gr_5_be_1', true, 1020)
  notebook = setNotebookSetItem(notebook, created.setId, 'kotenCulture', 'kc001', true, 1030)
  assert.deepEqual(notebook.sets[0].refs, [
    'vocab:book',
    'grammar:gr_5_be_1',
    'kotenCulture:kc001',
  ])

  notebook = moveNotebookSetItem(notebook, created.setId, 'kotenCulture:kc001', 'up', 1040)
  assert.deepEqual(notebook.sets[0].refs, [
    'vocab:book',
    'kotenCulture:kc001',
    'grammar:gr_5_be_1',
  ])
  notebook = updateNotebookSet(notebook, created.setId, {
    title: '直前チェック',
    description: '間違えた項目を集約',
  }, 1050)
  assert.equal(notebook.sets[0].title, '直前チェック')
  assert.equal(notebook.sets[0].description, '間違えた項目を集約')

  const groups = notebookSetDomainGroups(notebook.sets[0])
  assert.equal(groups.vocab.length, 1)
  assert.equal(groups.grammar.length, 1)
  assert.equal(groups.kotenCulture.length, 1)

  notebook = recordNotebookSetLaunch(notebook, {
    setId: created.setId,
    setTitle: notebook.sets[0].title,
    domain: 'grammar',
    count: 1,
    timestamp: 2000,
  })
  assert.deepEqual(
    Object.fromEntries(Object.entries(notebook.sessions[0]).filter(([key]) => key !== 'id')),
    {
      setId: created.setId,
      setTitle: '直前チェック',
      domain: 'grammar',
      mode: 'quiz',
      count: 1,
      startedAt: 2000,
    },
  )
})

test('以前のマイ単語と古典・漢文の登録リストはノートの保存と単語帳へ移し、全教材の正誤・期限・最近履歴を読む', () => {
  const day = 20000
  const learningNotebook = foldLegacySavedLists(
    foldLegacyMyWords(
      setNotebookItemSaved(
        setNotebookItemSaved(createLearningNotebook(), 'phrases', 'idm_get_up', true, 10),
        'listening',
        'listen_1_01',
        true,
        20,
      ),
      ['book'],
      { timestamp: 30 },
    ),
    {
      kotenWordList: ['k001'],
      kotenGrammarList: ['kg_neg_zu'],
      kotenCultureList: ['kc001'],
      kanbunVocabList: ['kv001'],
    },
    { timestamp: 40 },
  )
  const state = {
    learningNotebook,
    srs: {
      book: { correct: 3, wrong: 1, box: 3, due: day, lastAt: 100 },
      idm_get_up: { correct: 1, wrong: 2, box: 0, due: day + 1, lastAt: 200 },
    },
    kotenSrs: { k001: { correct: 2, wrong: 0, box: 4, due: day - 1, lastAt: 300 } },
    kotenGrammarSrs: {},
    kotenCultureSrs: {},
    etymologySrs: {},
    kanbunVocabSrs: { kv001: { correct: 1, wrong: 0, box: 1, due: day + 3, lastAt: 250 } },
  }
  // 以前のマイ単語は「マイ単語」、古典・漢文の登録はそれぞれの登録リストの冊に入り、ノートにも保存したまま残る。
  assert.deepEqual(
    state.learningNotebook.sets.map((set) => [set.id, set.title, set.refs]),
    [
      [MY_WORDS_SET_ID, 'マイ単語', ['vocab:book']],
      [KOTEN_SAVED_SET_ID, '古典の登録リスト', ['kotenVocab:k001', 'kotenGrammar:kg_neg_zu', 'kotenCulture:kc001']],
      [KANBUN_SAVED_SET_ID, '漢文の登録リスト', ['kanbunVocab:kv001']],
    ],
  )
  assert.equal(isNotebookItemSaved(state, 'vocab', 'book'), true)
  assert.equal(isNotebookItemSaved(state, 'kanbunVocab', 'kv001'), true)
  assert.equal(notebookSavedRefs(state).length, 7)
  assert.deepEqual(notebookSavedCounts(state), {
    vocab: 1,
    phrases: 1,
    grammar: 0,
    listening: 1,
    dictation: 0,
    etymology: 0,
    kotenVocab: 1,
    kotenGrammar: 1,
    kotenCulture: 1,
    kotenInterpretation: 0,
    kanbunVocab: 1,
    kanbunGrammar: 0,
    kanbunCulture: 0,
    kanbunKundoku: 0,
    kanbunReading: 0,
    kokugoVocab: 0,
    socialTerms: 0,
    socialPractice: 0,
    scienceTerms: 0,
    sciencePractice: 0,
    customCards: 0,
  })
  // 同じ登録を何度読み込んでも、冊も項目も増えない。登録が1つもなければ冊を作らない。
  const again = foldLegacySavedLists(learningNotebook, { kotenWordList: ['k001'], kanbunVocabList: ['kv001'] }, { timestamp: 50 })
  assert.deepEqual(again.sets.map((set) => set.refs.length), [1, 3, 1])
  assert.equal(foldLegacySavedLists(createLearningNotebook(), {}).sets.length, 0)
  assert.deepEqual(notebookItemProgress(state, 'vocab', 'book', day), {
    entry: state.srs.book,
    correct: 3,
    wrong: 1,
    attempts: 4,
    accuracy: 0.75,
    box: 3,
    due: true,
    lastAt: 100,
  })
  assert.deepEqual(
    notebookRecentItems(state, { day }).map(({ item }) => item.ref),
    ['kotenVocab:k001', 'kanbunVocab:kv001', 'phrases:idm_get_up', 'vocab:book'],
  )
})

test('統合ノートの保存と単語帳は端末・進捗コード・クラウドの全経路で復元し、以前の登録リストも単語帳へ移す', () => {
  const before = selectProgressState(useStore.getState())
  try {
    useStore.setState({
      ...before,
      learningNotebook: createLearningNotebook(),
    })
    useStore.getState().toggleNotebookItem('vocab', 'book')
    useStore.getState().toggleNotebookItem('phrases', 'idm_get_up')
    useStore.getState().toggleNotebookItem('kotenGrammar', 'kg_neg_zu')
    useStore.getState().updateNotebookItem('listening', 'listen_1_01', {
      note: '最後の提案を聞く',
      tags: ['聞き直す'],
    })
    const setId = useStore.getState().createNotebookSet('明日の10問', '朝に解く')
    useStore.getState().setNotebookSetItem(setId, 'vocab', 'book', true)
    useStore.getState().setNotebookSetItem(setId, 'listening', 'listen_1_01', true)
    // 教材をまたいでまとめて入れる（短文解釈の重要語と文法など）。不正な参照は入れない。
    useStore.getState().setNotebookSetRefs(setId, ['kotenVocab:k001', 'kotenGrammar:kg_neg_zu', 'bad'], true)

    const current = useStore.getState()
    // 英単語をノートに保存しても、単語帳へは勝手に入れない（単語帳への出し入れは別の操作）。
    assert.equal(isNotebookItemSaved(current, 'vocab', 'book'), true)
    assert.equal(isNotebookItemSaved(current, 'kotenGrammar', 'kg_neg_zu'), true)
    assert.equal('myList' in selectProgressState(current), false)
    assert.equal('kotenGrammarList' in current, false)
    assert.equal(current.learningNotebook.sets.length, 1)
    assert.deepEqual(current.learningNotebook.sets[0].refs, [
      'vocab:book',
      'listening:listen_1_01',
      'kotenVocab:k001',
      'kotenGrammar:kg_neg_zu',
    ])
    assert.ok(PERSISTED_PROGRESS_FIELDS.includes('learningNotebook'))
    assert.deepEqual(selectProgressState(current).learningNotebook, current.learningNotebook)

    const decoded = decodeProgress(encodeProgress(current))
    assert.equal(decoded.learningNotebook.sets[0].title, '明日の10問')
    assert.equal(decoded.learningNotebook.entries['listening:listen_1_01'].note, '最後の提案を聞く')
    assert.equal(progressStateFromPayload(decoded).learningNotebook.sets[0].refs.length, 4)

    const cloud = progressStateFromCloud(decoded, before)
    assert.equal(cloud.learningNotebook.sets[0].description, '朝に解く')
    // 以前のクラウド保存の「マイ単語」（myList）と古典の登録リストは、端末で作った単語帳を消さずに単語帳へ移す。
    const oldCloud = progressStateFromCloud({ myList: ['book'], kotenGrammarList: ['kg_neg_zu'] }, current)
    assert.deepEqual(oldCloud.learningNotebook.sets.map((set) => set.title), ['マイ単語', '明日の10問', '古典の登録リスト'])
    assert.deepEqual(oldCloud.learningNotebook.sets[0].refs, ['vocab:book'])
    assert.deepEqual(oldCloud.learningNotebook.sets[2].refs, ['kotenGrammar:kg_neg_zu'])
    assert.equal('kotenGrammarList' in oldCloud, false)

    useStore.getState().toggleNotebookItem('vocab', 'book')
    assert.equal(isNotebookItemSaved(useStore.getState(), 'vocab', 'book'), false)
  } finally {
    useStore.setState(before)
  }
})

test('全教材の学習項目・非表示・優先度は保存、コード、クラウド、分類リセットを同じ契約で通る', () => {
  const before = selectProgressState(useStore.getState())
  try {
    const emptyPayload = buildPayload({
      ...before,
      learningNotebook: createLearningNotebook(),
    })
    assert.equal('contentPlan' in emptyPayload.learningNotebook, false)
    assert.deepEqual(
      progressStateFromPayload(emptyPayload).learningNotebook.contentPlan.entries,
      {},
    )

    let contentPlan = updateLearningContentPlan(
      undefined,
      'usage',
      'idm_get_up',
      'register',
      100,
    )
    contentPlan = updateLearningContentPlan(
      contentPlan,
      'usage',
      'idm_get_up',
      'raise-priority',
      200,
    )
    contentPlan = updateLearningContentPlan(
      contentPlan,
      'math',
      'math-linear-001',
      'hide',
      300,
    )
    useStore.setState({
      ...before,
      learningNotebook: { ...createLearningNotebook(), contentPlan },
    })
    useStore.getState().updateLearningContentPlanItem(
      'usage',
      'idm_get_up',
      'raise-priority',
    )

    const current = useStore.getState()
    assert.equal(
      learningContentPlanEntry(
        current.learningNotebook.contentPlan,
        'usage',
        'idm_get_up',
      ).priority,
      2,
    )
    assert.equal(
      learningContentPlanEntry(
        current.learningNotebook.contentPlan,
        'math',
        'math-linear-001',
      ).hidden,
      true,
    )

    const decoded = decodeProgress(encodeProgress(current))
    assert.equal(decoded.learningNotebook.contentPlan.entries['usage:idm_get_up'].priority, 2)
    assert.equal(
      progressStateFromPayload(decoded)
        .learningNotebook.contentPlan.entries['math:math-linear-001'].hidden,
      true,
    )
    assert.equal(
      progressStateFromCloud(decoded, before)
        .learningNotebook.contentPlan.entries['usage:idm_get_up'].registered,
      true,
    )

    useStore.getState().resetProgress(['saved'])
    assert.deepEqual(useStore.getState().learningNotebook.contentPlan.entries, {})
  } finally {
    useStore.setState(before)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import LZString from 'lz-string'

import {
  createInitialLearningState,
  localDayIndexAt,
  migratePersistedState,
  progressStateFromPayload,
  normalizeOrder,
  todayIndex,
  useStore,
} from '../src/store/useStore.js'
import {
  progressStateFromCloud,
  resetProgressEverywhere,
} from '../src/lib/cloudSync.js'
import {
  KANBUN_SAVED_SET_ID,
  KOTEN_SAVED_SET_ID,
  createStarterLearningNotebook,
  foldLegacyMyWords,
} from '../src/lib/learningNotebook.js'
import {
  ALL_PROGRESS_RESET_GROUP_IDS,
  PROGRESS_RESET_GROUPS,
  RESET_PRESERVED_PROGRESS_FIELDS,
  RESETTABLE_PROGRESS_FIELDS,
  progressResetFieldsForGroups,
} from '../src/lib/progressReset.js'
import { buildDeck, buildPhraseDeck, overallProgress } from '../src/lib/session.js'
import { ALL_WORDS, getWord } from '../src/data/vocab.js'
import { PHONETIC_OVERRIDES } from '../src/data/phonetic-overrides.js'
import {
  GRAMMAR,
  GRAMMAR_LEVEL_TARGETS,
  GRAMMAR_TOPIC_MINIMUM,
  GRAMMAR_TOTAL_TARGET,
  grammarByLevel,
  grammarPatternGroup,
  samePatternExamplesFor,
} from '../src/data/grammar.js'
import { PHRASES } from '../src/data/phrases.js'
import { PASSAGES } from '../src/data/passages.js'
import {
  READING_QUESTION_COUNTS,
  getReadingQuestions,
} from '../src/data/reading-questions.js'
import {
  READING_WORD_COUNT_TARGETS,
  passageWordCount,
} from '../src/data/reading-study.js'
import { lemmaCandidates, resolvePassageWord } from '../src/data/passage-gloss.js'
import {
  PERSISTED_PROGRESS_FIELDS,
  buildPayload,
  decodeProgress,
  encodeProgress,
  selectProgressState,
} from '../src/lib/progressCode.js'
import {
  buildDictationDeck,
  DICTATION_ITEMS,
  DICTATION_PROFILES,
  dictationByLevel,
} from '../src/data/dictation.js'
import { scoreDictation } from '../src/lib/dictation.js'
import {
  buildListeningDeck,
  LISTENING_ITEMS,
  LISTENING_PROFILES,
  LISTENING_TYPE_META,
  listeningByLevel,
  listeningSpokenSegments,
  shuffledListeningChoices,
} from '../src/data/listening.js'
import { getKoten } from '../src/data/koten.js'
import { getKotenGrammar, KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import {
  KOTEN_INTERPRETATIONS,
  KOTEN_INTERPRETATION_FOCUS,
  KOTEN_INTERPRETATION_LEVELS,
  pickKotenInterpretationIds,
} from '../src/data/koten-interpretations.js'

const entry = (due = todayIndex()) => ({
  box: 0,
  correct: 0,
  wrong: 1,
  due,
  last: due,
})

test('旧ポータルの独立辞書を英語アプリ内へ移し、主要8コンテンツ順へ移行する', () => {
  const legacyOrder = [
    'eigo-quest',
    'math-quest',
    'eigo-dict',
    'koten-quest',
    'other-subjects',
    'literature-listening',
  ]
  const normalized = normalizeOrder(legacyOrder)
  // 2026-12-08 に古典・漢文・現代文を国語アプリにまとめ、英語・国語・数学・理科・社会・名作・自作カードの順にした。
  assert.deepEqual(normalized, [
    'eigo-quest',
    'kokugo-quest',
    'math-quest',
    'science-quest',
    'social-quest',
    'literature-listening',
    'custom-cards',
  ])
})

test('現地日付は日本時間の午前0時で切り替わる', () => {
  const jstOffset = -540
  const start = localDayIndexAt(Date.parse('2026-07-27T00:00:00+09:00'), jstOffset)
  assert.equal(localDayIndexAt(Date.parse('2026-07-27T08:59:59+09:00'), jstOffset), start)
  assert.equal(localDayIndexAt(Date.parse('2026-07-27T23:59:59+09:00'), jstOffset), start)
  assert.equal(localDayIndexAt(Date.parse('2026-07-28T00:00:00+09:00'), jstOffset), start + 1)
})

test('ホームの単語進捗は文法・熟語IDを数えない', () => {
  const phrase = PHRASES[0]
  const srs = {
    gr_5_be_1: entry(-1),
    [phrase.id]: entry(-1),
  }
  assert.deepEqual(overallProgress(srs), {
    seen: 0,
    mastered: 0,
    due: 0,
    total: ALL_WORDS.length,
  })
  assert.equal(buildDeck({ type: 'due' }, { srs, size: 20 }).length, 0)

  srs.read = entry(-1)
  assert.equal(overallProgress(srs).due, 1)
  assert.equal(buildDeck({ type: 'due' }, { srs, size: 20 })[0].id, 'read')
})

test('熟語の期限切れ復習は種類別デッキに現れる', () => {
  const phrase = PHRASES[0]
  const deck = buildPhraseDeck(
    { type: 'phraseDue', kind: phrase.kind },
    { srs: { [phrase.id]: entry(-1) }, size: 20 },
  )
  assert.deepEqual(deck.map((item) => item.id), [phrase.id])
})

test('同綴異音語は見出し語の品詞・語義に合うIPAを使う', () => {
  for (const [id, ipa] of Object.entries(PHONETIC_OVERRIDES)) {
    assert.equal(getWord(id)?.phonetic, ipa, id)
  }
  assert.equal(getWord('read').phonetic, '/ˈɹid/')
  // minute のカードは「分」なので /ˈmɪnət/。「微小な」の /maɪˈnut/ は heteronyms.js の読み分けに置く。
  assert.equal(getWord('minute').phonetic, '/ˈmɪnət/')
})

test('全ての文法問題は正解を入れると完成文を含む', () => {
  const normalize = (text) =>
    text.replace(/\s+/g, ' ').replace(/\s+([,.?!])/g, '$1').trim()
  for (const item of GRAMMAR) {
    const completed = normalize(item.q.replace('___', item.answer))
    assert.ok(completed.includes(normalize(item.sentence.en)), item.id)
  }
})

test('英文法は全7級に収録目標どおりの問数があり、重複のない4択を備える', () => {
  assert.equal(GRAMMAR.length, GRAMMAR_TOTAL_TARGET)
  for (const [level, target] of Object.entries(GRAMMAR_LEVEL_TARGETS)) {
    assert.equal(grammarByLevel(level).length, target, level)
  }
  assert.equal(new Set(GRAMMAR.map((item) => item.id)).size, GRAMMAR.length)
  assert.equal(new Set(GRAMMAR.map((item) => item.q)).size, GRAMMAR.length)
  for (const item of GRAMMAR) {
    assert.equal(item.choices.length, 4, item.id)
    assert.equal(new Set(item.choices).size, 4, item.id)
    assert.ok(item.choices.includes(item.answer), item.id)
  }
})

test('生成した英文法は完成文・和訳・パターン情報を全件検証できる', () => {
  const generated = GRAMMAR.filter((item) => item.id.startsWith('gr_auto_'))
  assert.equal(generated.length, 2500)
  for (const item of generated) {
    assert.equal(item.q.replace('___', item.answer), item.sentence.en, item.id)
    assert.doesNotMatch(item.sentence.ja, /[A-Za-z]/, item.id)
    assert.match(item.pattern, /^auto:/, item.id)
  }
  const patternCounts = generated.reduce((groups, item) => {
    groups.set(item.pattern, [...(groups.get(item.pattern) ?? []), item])
    return groups
  }, new Map())
  assert.equal(patternCounts.size, 131)
  for (const [pattern, items] of patternCounts) {
    assert.ok(items.length >= 10, pattern)
  }
})

test('全ての文法問題は同じ級・単元の完成例を2文表示できる', () => {
  for (const item of GRAMMAR) {
    const examples = samePatternExamplesFor(item)
    assert.equal(examples.length, GRAMMAR_TOPIC_MINIMUM - 1, item.id)
    assert.ok(examples.every((example) => example.id !== item.id), item.id)
    assert.ok(examples.every((example) => example.en && example.ja), item.id)
    for (const example of examples) {
      const source = GRAMMAR.find((candidate) => candidate.id === example.id)
      assert.equal(source.level, item.level, item.id)
      assert.equal(source.topic, item.topic, item.id)
      const patternGroup = grammarPatternGroup(item)
      const sameGroupCount = patternGroup
        ? GRAMMAR.filter((candidate) =>
            candidate.level === item.level
            && candidate.topic === item.topic
            && grammarPatternGroup(candidate) === patternGroup).length
        : 0
      if (sameGroupCount > GRAMMAR_TOPIC_MINIMUM - 1) {
        assert.equal(grammarPatternGroup(source), patternGroup, item.id)
      }
    }
  }
})

test('長文の原形推定は活用形を戻し、独立見出し used は文脈語義を保つ', () => {
  const expected = {
    uses: 'use',
    used: 'used',
    studied: 'study',
    tried: 'try',
    running: 'run',
    planned: 'plan',
  }
  for (const [surface, id] of Object.entries(expected)) {
    if (surface !== 'used') assert.ok(lemmaCandidates(surface).includes(id), surface)
    else assert.ok(lemmaCandidates(surface).includes('use'), surface)
    assert.equal(resolvePassageWord(surface, {})?.id, id, surface)
  }
})

test('各長文に内容理解問題があり、正解が選択肢に含まれる', () => {
  assert.deepEqual(
    new Set(PASSAGES.map((passage) => passage.level)),
    new Set(['5', '4', '3', 'pre2', 'pre2plus', '2', 'pre1', '1']),
  )
  for (const passage of PASSAGES) {
    const questions = getReadingQuestions(passage.id)
    assert.equal(questions.length, READING_QUESTION_COUNTS[passage.level], passage.id)
    for (const question of questions) assert.ok(question.choices.includes(question.answer), passage.id)
  }
})

test('長文は級別の本試験上限対策語数と段落構成を満たす', () => {
  for (const passage of PASSAGES) {
    const target = READING_WORD_COUNT_TARGETS[passage.level]
    const count = passageWordCount(passage)
    assert.ok(target, passage.level)
    assert.ok(count >= target.min && count <= target.max, `${passage.id}: ${count}語`)
    assert.ok(
      passage.sentences.filter((sentence) => sentence.paragraphStart).length >= 2,
      `${passage.id}: 段落`,
    )
  }
})

test('学習記録の全永続項目は端末保存・画面発行・クラウド復元で同じ契約を使う', () => {
  const state = useStore.getState()
  const transientFields = new Set([
    'screen',
    'params',
    'stack',
    'speechSettingsOpen',
    'speechSettingsRequest',
    'quizSession',
    'interruptedSession',
  ])
  const stateDataFields = Object.keys(state)
    .filter((field) => typeof state[field] !== 'function' && !transientFields.has(field))
    .sort()

  assert.deepEqual([...PERSISTED_PROGRESS_FIELDS].sort(), stateDataFields)
  assert.deepEqual(Object.keys(selectProgressState(state)), PERSISTED_PROGRESS_FIELDS)
  assert.deepEqual(
    Object.keys(buildPayload(state)).filter((field) => field !== 'v'),
    PERSISTED_PROGRESS_FIELDS,
  )
  assert.deepEqual(Object.keys(progressStateFromPayload(buildPayload(state))), PERSISTED_PROGRESS_FIELDS)
  // 会話表現の滞在の記録（conversationStory）は、クラウドからの復元に入れない（2026-12-23 利用者「firebaseは本機能に関係なくないか？」、
  // requests/2026-12-23-conversation-story.json）。復元は端末の記録に重ねるだけなので、返さない項目は端末の記録がそのまま残る。
  const DEVICE_ONLY_FIELDS = ['conversationStory']
  assert.deepEqual(
    Object.keys(progressStateFromCloud(buildPayload(state), state)),
    PERSISTED_PROGRESS_FIELDS.filter((field) => !DEVICE_ONLY_FIELDS.includes(field)),
  )

  const currentPortal = {
    ...state,
    portalOrder: [...state.portalOrder].reverse(),
    portalHidden: [state.portalOrder[0]],
  }
  const legacyCloudState = progressStateFromCloud({}, currentPortal)
  assert.deepEqual(legacyCloudState.portalOrder, currentPortal.portalOrder)
  assert.deepEqual(legacyCloudState.portalHidden, currentPortal.portalHidden)

  const portable = selectProgressState({
    ...state,
    vocabHistory: ['read', 'access'],
    kanbunVocabSrs: { kv001: entry(21) },
    kanbunGrammarSrs: { kgw001: entry(22) },
    kanbunCultureSrs: { kcw001: entry(23) },
    kanbunKundokuSrs: { kk001: entry(24) },
    kanbunReadingSrs: { kr_shushu_1: entry(24) },
    battleStars: 123,
    battleXpSpent: 50,
    battleStoryStep: 5,
    stats: { ...state.stats, xp: 500 },
  })
  const restored = decodeProgress(encodeProgress(portable))
  assert.deepEqual(restored.vocabHistory, ['read', 'access'])
  assert.equal(restored.battleStars, 123)
  assert.equal(restored.battleXpSpent, 50)
  assert.equal(restored.battleStoryStep, 5)
  assert.deepEqual(restored.kanbunVocabSrs, portable.kanbunVocabSrs)
  assert.deepEqual(restored.kanbunGrammarSrs, portable.kanbunGrammarSrs)
  assert.deepEqual(restored.kanbunCultureSrs, portable.kanbunCultureSrs)
  assert.deepEqual(restored.kanbunKundokuSrs, portable.kanbunKundokuSrs)
  assert.deepEqual(restored.kanbunReadingSrs, portable.kanbunReadingSrs)
  // 漢文の登録リストは保存項目ではなく、単語帳（learningNotebook）で持ち運ぶ。
  assert.equal('kanbunVocabList' in restored, false)

  const restoredFromCloud = progressStateFromCloud(portable, state)
  for (const field of [
    'kanbunVocabSrs',
    'kanbunGrammarSrs',
    'kanbunCultureSrs',
    'kanbunKundokuSrs',
    'kanbunReadingSrs',
  ]) {
    assert.deepEqual(restoredFromCloud[field], portable[field], field)
  }
  // 以前のクラウド保存の漢文の登録リストは、単語帳「漢文の登録リスト」へ移して読み込む。
  const oldKanbunCloud = progressStateFromCloud(
    { ...portable, kanbunVocabList: ['kv001'], kanbunCultureList: ['kcw001'] },
    state,
  )
  assert.equal('kanbunVocabList' in oldKanbunCloud, false)
  assert.deepEqual(
    oldKanbunCloud.learningNotebook.sets.find((set) => set.id === KANBUN_SAVED_SET_ID)?.refs,
    ['kanbunVocab:kv001', 'kanbunCulture:kcw001'],
  )

  const progressSource = readFileSync(
    new URL('../src/screens/Progress.jsx', import.meta.url),
    'utf8',
  )
  const storeSource = readFileSync(
    new URL('../src/store/useStore.js', import.meta.url),
    'utf8',
  )
  assert.match(progressSource, /useStore\(useShallow\(selectProgressState\)\)/)
  assert.match(storeSource, /partialize:\s*selectProgressState/)
})

test('履歴リセットの7分類は全59永続項目を漏れなく一度だけ扱う', () => {
  const groupIds = PROGRESS_RESET_GROUPS.map((group) => group.id)
  const combinedFields = [
    ...RESETTABLE_PROGRESS_FIELDS,
    ...RESET_PRESERVED_PROGRESS_FIELDS,
  ]

  assert.deepEqual(groupIds, ALL_PROGRESS_RESET_GROUP_IDS)
  assert.equal(new Set(groupIds).size, groupIds.length, '分類IDを重複させない')
  // 以前の「マイ単語」（myList）と古典・漢文の登録リストは単語帳へ移したので、保存項目には持たない。
  // 自作カード（英単語以外のカード・作ったカテゴリー・その記録）の3項目を足した（2026-09-30）。
  // 英単語・熟語のスペルのテストの記録（spellingSrs）を足した（2026-12-11、requests/2026-12-11-vocab-test-meaning-spelling.json）。
  // 国語の語彙の記録（kokugoVocabSrs）を足した（2026-12-11、requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 会話表現の滞在の記録（conversationStory）を足した（2026-12-23、requests/2026-12-23-conversation-story.json）。
  // 2026-12-27、漢文の読解の記録（kanbunReadingSrs）を足した（requests/2026-12-27-university-exam-gaps.json）。
  // 2026-12-27、社会・理科の実力診断の記録（subjectDiagnostics）を足した（requests/2026-12-27-junior-subject-diagnostic.json）。
  // 2026-12-30、学習診断の途中の答え（diagnosticProgress）を足した（requests/2026-12-30-diagnostic-straight-through.json）。
  assert.equal(PERSISTED_PROGRESS_FIELDS.length, 59)
  assert.equal(PERSISTED_PROGRESS_FIELDS.includes('myList'), false)
  assert.equal(PERSISTED_PROGRESS_FIELDS.includes('kotenWordList'), false)
  assert.equal(PERSISTED_PROGRESS_FIELDS.includes('kanbunCultureList'), false)
  assert.equal(RESETTABLE_PROGRESS_FIELDS.length, 56) // diagnosticProgress を「診断・テスト結果」で消す（2026-12-30）。 subjectDiagnostics を「診断・テスト結果」で消す（2026-12-27）。 conversationStory を「学習を終えた記録」で消す（2026-12-23）。 spellingSrs・kokugoVocabSrs を「復習の記録と予定」で消す（2026-12-11）
  assert.equal(RESET_PRESERVED_PROGRESS_FIELDS.length, 3)
  assert.equal(new Set(combinedFields).size, combinedFields.length, '保存項目を二重分類しない')
  assert.deepEqual(
    [...combinedFields].sort(),
    [...PERSISTED_PROGRESS_FIELDS].sort(),
    '全保存項目をリセット対象または保持対象のどちらか一方へ分類する',
  )
  assert.deepEqual(
    progressResetFieldsForGroups(['dictionary', 'dictionary', 'unknown']),
    ['vocabHistory'],
    '重複・未知の選択肢を実行対象へ混ぜない',
  )
})

test('部分リセットは選択分類だけを初期化し、他の保存項目と進行中セッションを保つ', () => {
  const original = useStore.getState()
  const fresh = createInitialLearningState()
  const selectedGroups = ['dictionary', 'results']
  const selectedFields = new Set(progressResetFieldsForGroups(selectedGroups))
  const quizSession = { ids: ['keep-current-session'], index: 2 }
  const dirtyProgress = Object.fromEntries(PERSISTED_PROGRESS_FIELDS.map((field) => {
    const initial = fresh[field]
    if (Array.isArray(initial)) return [field, [`keep-${field}`]]
    if (initial === null) return [field, `keep-${field}`]
    if (typeof initial === 'number') return [field, initial + 123]
    if (typeof initial === 'string') return [field, `keep-${field}`]
    if (typeof initial === 'boolean') return [field, !initial]
    return [field, { keepField: field }]
  }))

  try {
    useStore.setState({ ...dirtyProgress, quizSession })
    useStore.getState().resetProgress(selectedGroups)
    const reset = useStore.getState()

    for (const field of PERSISTED_PROGRESS_FIELDS) {
      assert.deepEqual(
        reset[field],
        selectedFields.has(field) ? fresh[field] : dirtyProgress[field],
        `${field} は選択状態どおりに扱う`,
      )
    }
    assert.deepEqual(reset.quizSession, quizSession)
  } finally {
    useStore.setState(original, true)
  }
})

test('全選択リセットは全永続項目を監査し、端末設定とメニュー配置だけを保つ', () => {
  const original = useStore.getState()
  const fresh = createInitialLearningState()
  const settings = { ...original.settings, dailyGoal: 50, ttsRate: 1.1 }
  const portalOrder = [...original.portalOrder].reverse()
  const portalHidden = portalOrder.slice(0, 1)
  const preserved = new Set(RESET_PRESERVED_PROGRESS_FIELDS)

  assert.deepEqual(
    [...PERSISTED_PROGRESS_FIELDS].sort(),
    Object.keys(fresh).sort(),
    '初期状態は全永続項目を過不足なく定義する',
  )

  const dirtyProgress = Object.fromEntries(PERSISTED_PROGRESS_FIELDS.map((field) => {
    if (field === 'settings') return [field, settings]
    if (field === 'portalOrder') return [field, portalOrder]
    if (field === 'portalHidden') return [field, portalHidden]
    const initial = fresh[field]
    if (Array.isArray(initial)) return [field, ['reset-sentinel']]
    if (initial === null) return [field, 123]
    if (typeof initial === 'number') return [field, 123]
    if (typeof initial === 'string') return [field, 'reset-sentinel']
    return [field, { resetSentinel: true }]
  }))

  try {
    useStore.setState({
      ...dirtyProgress,
      quizSession: { ids: ['reset-sentinel'] },
    })

    useStore.getState().resetProgress()
    const reset = useStore.getState()

    for (const field of PERSISTED_PROGRESS_FIELDS) {
      assert.deepEqual(
        reset[field],
        preserved.has(field) ? dirtyProgress[field] : fresh[field],
        `${field} のリセット契約`,
      )
    }
    assert.equal(reset.quizSession, null)
  } finally {
    useStore.setState(original, true)
  }
})

test('ログイン中の部分リセットは非選択データを保った全状態を即時保存する', async () => {
  const original = useStore.getState()
  const writes = []
  const keptSrs = { keepWord: entry(12) }
  const keptNotebook = foldLegacyMyWords(undefined, ['keepWord'], { timestamp: 1 })
  try {
    useStore.setState({
      srs: keptSrs,
      learningNotebook: keptNotebook,
      vocabHistory: ['clearWord'],
    })
    const result = await resetProgressEverywhere(
      { uid: 'student-partial', email: 'partial@example.test' },
      ['dictionary'],
      async (uid, email) => {
        writes.push({ uid, email, progress: selectProgressState(useStore.getState()) })
      },
    )

    assert.deepEqual(result, { scope: 'device-and-cloud' })
    assert.equal(writes.length, 1)
    assert.deepEqual(writes[0].progress.vocabHistory, [])
    assert.deepEqual(writes[0].progress.srs, keptSrs)
    assert.deepEqual(writes[0].progress.learningNotebook, keptNotebook)
  } finally {
    useStore.setState(original, true)
  }
})

test('ログイン中のリセットは端末状態を先に初期化し、遅延せずクラウドへ保存する', async () => {
  const original = useStore.getState()
  const writes = []
  try {
    useStore.setState({
      srs: { resetWord: entry() },
      learningNotebook: foldLegacyMyWords(undefined, ['resetWord'], { timestamp: 1 }),
    })
    const result = await resetProgressEverywhere(
      { uid: 'student-1', email: 'student@example.test' },
      async (uid, email) => {
        writes.push({ uid, email, progress: selectProgressState(useStore.getState()) })
      },
    )

    assert.deepEqual(result, { scope: 'device-and-cloud' })
    assert.equal(writes.length, 1)
    assert.equal(writes[0].uid, 'student-1')
    assert.deepEqual(writes[0].progress.srs, {})
    // 単語帳はリセット直後の形（空の「マイ単語」を1冊だけ持つ）に戻る。
    assert.deepEqual(writes[0].progress.learningNotebook, createStarterLearningNotebook())
  } finally {
    useStore.setState(original, true)
  }
})

test('進捗コードは廃止済みデータを再保存せず、旧コードも読み込める', () => {
  const base = {
    srs: {},
    kotenSrs: {},
    kotenGrammarSrs: { kg_neg_zu: entry(20) },
    kotenCultureSrs: { kc001: entry(21) },
    kotenInterpretationSrs: {},
    myList: [],
    kotenWordList: ['k001'],
    kotenGrammarList: ['kg_neg_zu'],
    kotenCultureList: ['kc001'],
    readingsDone: [],
    mathDone: [],
    mathMastery: {},
    skillStats: {},
    engPos: null,
    battleRelicLevel: 15,
    battleStars: 390,
    battleXpSpent: 200,
    battleThemeId: 'art-tactics',
    battleStudentId: 'noa',
    battleTraitInvestments: {
      noa: { insight: 1 },
      kaito: { courage: 1 },
    },
    battleStoryStep: 7,
    portalOrder: [],
    portalHidden: [],
    stats: { xp: 500 },
    settings: {},
  }
  const current = decodeProgress(encodeProgress({ ...base, vnCleared: ['ep1_first_day'] }))
  assert.equal('vnCleared' in current, false)
  const legacyCode = `EQ1-${LZString.compressToEncodedURIComponent(JSON.stringify({
    ...base,
    v: 1,
    vnCleared: ['ep1_first_day'],
  }))}`
  const restored = decodeProgress(legacyCode)
  assert.deepEqual(restored.vnCleared, ['ep1_first_day'])
  useStore.getState().importCode(legacyCode)
  assert.equal('vnCleared' in useStore.getState(), false)
  // 以前のコードの古典の登録リストは、読み込むと単語帳「古典の登録リスト」に入り、保存項目には残らない。
  assert.equal('kotenWordList' in useStore.getState(), false)
  assert.deepEqual(
    useStore.getState().learningNotebook.sets.find((set) => set.id === KOTEN_SAVED_SET_ID)?.refs,
    ['kotenVocab:k001', 'kotenGrammar:kg_neg_zu', 'kotenCulture:kc001'],
  )
  assert.deepEqual(restored.kotenWordList, ['k001'])
  assert.deepEqual(restored.kotenGrammarList, ['kg_neg_zu'])
  assert.deepEqual(restored.kotenCultureList, ['kc001'])
  assert.deepEqual(restored.kotenGrammarSrs, { kg_neg_zu: entry(20) })
  assert.deepEqual(restored.kotenCultureSrs, { kc001: entry(21) })
  assert.equal(restored.battleRelicLevel, 15)
  assert.equal(restored.battleStars, 390)
  assert.equal(restored.battleXpSpent, 200)
  assert.equal(restored.battleThemeId, 'art-tactics')
  assert.equal(restored.battleStudentId, 'noa')
  assert.deepEqual(restored.battleTraitInvestments, {
    noa: { insight: 1 },
    kaito: { courage: 1 },
  })
  assert.equal(restored.battleStoryStep, 7)
  const legacyStudentCode = encodeProgress({ ...base, battleStudentId: 'sora' })
  assert.equal(decodeProgress(legacyStudentCode).battleStudentId, 'sora')
  useStore.getState().importCode(legacyStudentCode)
  assert.equal(useStore.getState().battleStudentId, 'kaito')
  assert.equal(decodeProgress(useStore.getState().exportCode()).battleStudentId, 'kaito')
  assert.equal(
    migratePersistedState({ ...base, battleStudentId: 'sora' }).battleStudentId,
    'kaito',
  )
  const storeSource = readFileSync(
    new URL('../src/store/useStore.js', import.meta.url),
    'utf8',
  )
  assert.match(storeSource, /version: 11/)
  assert.match(storeSource, /migrate: migratePersistedState/)
  // 端末保存（版10まで）の登録リストも、読み込み時に単語帳へ移してから保存項目を捨てる。
  const migrated = migratePersistedState({ ...base })
  assert.equal('kotenCultureList' in migrated, false)
  assert.deepEqual(
    migrated.learningNotebook.sets.find((set) => set.id === KOTEN_SAVED_SET_ID)?.refs,
    ['kotenVocab:k001', 'kotenGrammar:kg_neg_zu', 'kotenCulture:kc001'],
  )
  assert.throws(() => decodeProgress(encodeProgress({ ...base, srs: [] })), /srs/)
  assert.throws(
    () => decodeProgress(encodeProgress({ ...base, battleRelicLevel: 100 })),
    /battleRelicLevel/,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({ ...base, battleStars: -1 })),
    /battleStars/,
  )
  assert.equal(
    decodeProgress(encodeProgress({ ...base, battleXpSpent: 501 })).battleXpSpent,
    501,
  )
  assert.equal(
    decodeProgress(encodeProgress({ ...base, battleXpSpent: -1 })).battleXpSpent,
    0,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({ ...base, battleThemeId: 'locked-room' })),
    /battleThemeId/,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({ ...base, battleStudentId: 'transfer-student' })),
    /battleStudentId/,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({
      ...base,
      battleStars: 100,
      battleTraitInvestments: { kaito: { courage: 2 } },
    })),
    /battleTraitInvestments/,
  )
  assert.throws(
    () => decodeProgress(encodeProgress({ ...base, battleStoryStep: -1 })),
    /battleStoryStep/,
  )
  const olderBase = { ...base }
  delete olderBase.battleStudentId
  delete olderBase.battleXpSpent
  delete olderBase.battleTraitInvestments
  delete olderBase.battleStoryStep
  const olderCode = `EQ1-${LZString.compressToEncodedURIComponent(JSON.stringify({
    ...olderBase,
    v: 1,
  }))}`
  useStore.getState().importCode(olderCode)
  assert.equal(useStore.getState().battleStudentId, 'mio')
  assert.equal(useStore.getState().battleXpSpent, 0)
  assert.deepEqual(useStore.getState().battleTraitInvestments, {})
  assert.equal(useStore.getState().battleStoryStep, 0)
})

test('星彩ポイント配分は旧互換値と放課後スターを減らさず保存される', () => {
  const previous = useStore.getState()
  useStore.setState({
    stats: { ...previous.stats, xp: 500 },
    battleStars: 200,
    battleTraitInvestments: {},
  })

  useStore.getState().raiseBattleTrait('kaito', 'courage')
  assert.equal(useStore.getState().stats.xp, 500)
  assert.equal(useStore.getState().battleStars, 200)
  assert.deepEqual(useStore.getState().battleTraitInvestments, {
    kaito: { courage: 1 },
  })

  const restored = decodeProgress(useStore.getState().exportCode())
  assert.deepEqual(restored.battleTraitInvestments, {
    kaito: { courage: 1 },
  })
  useStore.getState().resetBattleStudentTraits('kaito')
  assert.deepEqual(useStore.getState().battleTraitInvestments, {})
})

test('旧XP互換値は不活性で、交換操作を公開しない', () => {
  const previous = useStore.getState()
  try {
    useStore.setState({
      stats: { ...previous.stats, xp: 289 },
      battleXpSpent: 40,
      battleStars: 100,
    })

    assert.equal(useStore.getState().exchangeXpForBattleStars, undefined)
    const restored = decodeProgress(useStore.getState().exportCode())
    assert.equal(restored.stats.xp, 289)
    assert.equal(restored.battleXpSpent, 40)
    assert.equal(restored.battleStars, 100)
  } finally {
    useStore.setState(previous, true)
  }
})

test('古典短文は単語・文法・常識を備え、登録先をすべて解決できる', () => {
  assert.ok(KOTEN_INTERPRETATIONS.length >= 30)
  assert.deepEqual(
    new Set(KOTEN_INTERPRETATIONS.map((item) => item.level)),
    new Set(KOTEN_INTERPRETATION_LEVELS.map((item) => item.id)),
  )
  assert.deepEqual(
    new Set(KOTEN_INTERPRETATIONS.map((item) => item.focus)),
    new Set(Object.keys(KOTEN_INTERPRETATION_FOCUS)),
  )
  assert.equal(new Set(KOTEN_GRAMMAR.map((item) => item.id)).size, KOTEN_GRAMMAR.length)

  for (const item of KOTEN_INTERPRETATIONS) {
    assert.equal(item.choices.length, 4, item.id)
    assert.equal(new Set(item.choices).size, 4, item.id)
    assert.ok(item.choices.includes(item.answer), item.id)
    assert.ok(item.vocabTip && item.grammarTip && item.culture?.title && item.culture?.body, item.id)
    assert.ok(item.wordIds.length > 0 && item.wordIds.every(getKoten), item.id)
    assert.ok(item.grammarIds.length > 0 && item.grammarIds.every(getKotenGrammar), item.id)
  }
})

test('古典短文の事前確認セットと実際の出題idは12問以内で一致する', () => {
  const sourceIds = KOTEN_INTERPRETATIONS.map((item) => item.id)
  const picked = pickKotenInterpretationIds(
    [...sourceIds, sourceIds[0], 'unknown'],
    { size: 12, rng: () => 0.25 },
  )
  assert.equal(picked.length, 12)
  assert.equal(new Set(picked).size, picked.length)
  assert.ok(picked.every((id) => sourceIds.includes(id)))
})

test('ディクテーションは全級に専用問題があり、文長が級ごとに段階化されている', () => {
  const levelOrder = ['5', '4', '3', 'pre2', '2', 'pre1', '1']
  const ids = new Set()
  const texts = new Set()
  let previousAverage = 0

  for (const level of levelOrder) {
    const profile = DICTATION_PROFILES[level]
    const items = dictationByLevel(level)
    assert.ok(profile, level)
    assert.ok(items.length >= 20, `${level}: ${items.length}問`)
    assert.ok(new Set(items.map((item) => item.topic)).size >= 6, `${level}: 話題の幅`)
    assert.ok(new Set(items.map((item) => item.focus)).size >= 6, `${level}: 構文の幅`)

    for (const item of items) {
      assert.ok(!ids.has(item.id), `${item.id}: id重複`)
      assert.ok(!texts.has(item.text.toLowerCase()), `${item.id}: 英文重複`)
      ids.add(item.id)
      texts.add(item.text.toLowerCase())
      assert.ok(item.text && item.ja && item.topic && item.kind && item.focus, item.id)
      assert.ok(
        item.wordCount >= profile.wordRange[0] && item.wordCount <= profile.wordRange[1],
        `${item.id}: ${item.wordCount}語`,
      )
    }

    const average = items.reduce((sum, item) => sum + item.wordCount, 0) / items.length
    assert.ok(average > previousAverage, `${level}: 平均${average.toFixed(1)}語`)
    previousAverage = average
  }

  assert.equal(ids.size, DICTATION_ITEMS.length)
  assert.equal(DICTATION_PROFILES['5'].recommendedPlays, 2)
  assert.equal(DICTATION_PROFILES['4'].recommendedPlays, 2)
  for (const level of ['pre2', '2', 'pre1', '1']) {
    assert.equal(DICTATION_PROFILES[level].recommendedPlays, 1, level)
  }
})

test('ディクテーション採点は句読点と大文字を許容し、語の抜け・余分・誤綴りを検出する', () => {
  const target = 'My sister walks to school every morning.'
  const exact = scoreDictation('my sister walks to school every morning', target)
  assert.equal(exact.exact, true)
  assert.equal(exact.score, 100)

  const missing = scoreDictation('My sister walks school every morning!', target)
  assert.equal(missing.exact, false)
  assert.ok(missing.alignment.some((part) => part.status === 'missing' && part.target === 'to'))

  const extra = scoreDictation('My sister quickly walks to school every morning.', target)
  assert.ok(extra.alignment.some((part) => part.status === 'extra' && part.answer === 'quickly'))

  const spelling = scoreDictation('My sister works to school every morning.', target)
  assert.ok(spelling.alignment.some((part) => part.status === 'incorrect'))

  const apostrophe = scoreDictation(
    "It strengthens workers' bargaining power.",
    'It strengthens workers’ bargaining power.',
  )
  assert.equal(apostrophe.exact, true)
})

test('ディクテーションの級別デッキと間違い復習は専用問題だけを返す', () => {
  const deck = buildDictationDeck(
    { type: 'level', levelId: '3' },
    { size: 8, rng: () => 0.25 },
  )
  assert.equal(deck.length, 8)
  assert.ok(deck.every((item) => item.level === '3'))
  assert.equal(new Set(deck.map((item) => item.id)).size, deck.length)

  const ids = deck.slice(0, 3).map((item) => item.id)
  const reviewDeck = buildDictationDeck(
    { type: 'dictationList', ids, levelId: '3' },
    { size: 0, rng: () => 0.5 },
  )
  assert.deepEqual(new Set(reviewDeck.map((item) => item.id)), new Set(ids))
})

test('リスニングは5〜3級が20問・準2級〜1級が30問で、形式・放送回数・情報量が級別設計に一致する', () => {
  const levelOrder = ['5', '4', '3', 'pre2', 'pre2plus', '2', 'pre1', '1']
  const ids = new Set()
  const stimuli = new Set()
  let previousAverage = 0

  for (const level of levelOrder) {
    const profile = LISTENING_PROFILES[level]
    const items = listeningByLevel(level)
    assert.ok(profile, level)
    // 大学入試の段（準2級〜1級）は、2026-12-27 に入試の問われ方をもとに10問ずつ足した。
    assert.equal(items.length, ['5', '4', '3'].includes(level) ? 20 : 30, `${level}: ${items.length}問`)
    assert.ok(new Set(items.map((item) => item.topic)).size >= 6, `${level}: 話題の幅`)
    assert.ok(new Set(items.map((item) => item.answer)).size >= 3, `${level}: 正解位置`)

    for (const [type, target] of Object.entries(profile.typeTargets)) {
      assert.equal(
        items.filter((item) => item.type === type).length,
        target,
        `${level}/${type}`,
      )
    }

    for (const item of items) {
      assert.ok(!ids.has(item.id), `${item.id}: id重複`)
      ids.add(item.id)
      assert.ok(LISTENING_TYPE_META[item.type], item.id)
      assert.equal(item.plays, profile.plays[item.type], `${item.id}: 放送回数`)
      assert.equal(
        item.choices.length,
        LISTENING_TYPE_META[item.type].spokenChoices ? 3 : 4,
        `${item.id}: 選択肢数`,
      )
      assert.ok(item.choices.some((choice) => choice.id === item.answer), item.id)
      assert.equal(new Set(item.choices.map((choice) => choice.text)).size, item.choices.length)

      const spoken = listeningSpokenSegments(item)
      assert.ok(spoken.length > 0, item.id)
      const stimulus = spoken.map((segment) => segment.text.toLowerCase()).join(' ')
      assert.ok(!stimuli.has(stimulus), `${item.id}: 音声重複`)
      stimuli.add(stimulus)

      if (LISTENING_TYPE_META[item.type].spokenChoices) {
        const choiceSegments = spoken.slice(-item.choices.length)
        choiceSegments.forEach((segment, index) => {
          assert.ok(segment.text.startsWith(`Number ${index + 1}.`), item.id)
        })
        assert.deepEqual(
          shuffledListeningChoices(item, () => 0).map((choice) => choice.id),
          item.choices.map((choice) => choice.id),
          `${item.id}: 音声番号を固定`,
        )
      } else {
        assert.equal(spoken.at(-1).speaker, 'Q', `${item.id}: 最後に設問`)
        assert.equal(spoken.at(-1).text, item.question, `${item.id}: 設問本文`)
      }
    }

    const average = items.reduce((sum, item) => sum + item.wordCount, 0) / items.length
    assert.ok(average > previousAverage, `${level}: 平均${average.toFixed(1)}語`)
    previousAverage = average
  }

  assert.equal(ids.size, LISTENING_ITEMS.length)
  assert.deepEqual(LISTENING_PROFILES['5'].plays, {
    response: 2,
    conversation: 2,
    picture: 2,
  })
  assert.equal(LISTENING_PROFILES['3'].plays.response, 1)
  assert.equal(LISTENING_PROFILES['3'].plays.conversation, 2)
  for (const level of ['pre2', 'pre2plus', '2', 'pre1', '1']) {
    assert.ok(Object.values(LISTENING_PROFILES[level].plays).every((plays) => plays === 1), level)
  }
})

test('リスニングの級別デッキと間違い復習は専用問題だけを返す', () => {
  for (const level of ['5', '4', '3', 'pre2', 'pre2plus', '2', 'pre1', '1']) {
    const deck = buildListeningDeck(
      { type: 'level', levelId: level },
      { size: 10, rng: () => 0.25 },
    )
    assert.equal(deck.length, 10, level)
    assert.ok(deck.every((item) => item.level === level), level)
    assert.equal(new Set(deck.map((item) => item.id)).size, deck.length, level)
    assert.deepEqual(
      new Set(deck.map((item) => item.type)),
      new Set(Object.keys(LISTENING_PROFILES[level].typeTargets)),
      `${level}: 10問でも全形式を含む`,
    )
  }

  const ids = listeningByLevel('pre1').slice(0, 4).map((item) => item.id)
  const reviewDeck = buildListeningDeck(
    { type: 'listeningList', ids, levelId: 'pre1' },
    { size: 0, rng: () => 0.5 },
  )
  assert.deepEqual(new Set(reviewDeck.map((item) => item.id)), new Set(ids))
})

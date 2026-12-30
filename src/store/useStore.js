import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import {
  decodeProgress,
  encodeProgress,
  selectProgressState,
} from '../lib/progressCode.js'
import { battleProgression, clampPos } from '../lib/adaptive.js'
import { VOCAB_MIX_DEFAULT, normalizeVocabMix } from '../lib/vocabMix.js'
import { SPEECH_RANGE_DEFAULT, normalizeSpeechRange } from '../lib/speechRange.js'
import { CONFIRM_ADVANCE_DEFAULT, CONFIRM_ROUNDS_DEFAULT, normalizeConfirmAdvance, normalizeConfirmRounds } from '../lib/confirmRounds.js'
import {
  appendCustomWords,
  customStudyWords,
  isCustomWordId,
  removeCustomWord,
  upsertCustomWord,
} from '../lib/customWords.js'
import {
  CUSTOM_CARD_QUIZ_DOMAIN,
  ENGLISH_TEMPLATE_ID,
  appendCustomCards,
  findCustomCategory,
  moveCustomCategory as moveCustomCategoryState,
  registerCustomCards,
  removeCustomCard,
  removeCustomCategory,
  upsertCustomCard,
  upsertCustomCategory,
} from '../lib/customCards.js'
import { mergeCustomLibrary, normalizeCustomLibrary } from '../lib/customLibrary.js'
import { customCardInput, customWordInput } from '../lib/customEntryForm.js'
import {
  dropQuizResults,
  dropReviewRecords,
  mergeBlocker,
  mergeCardsPreview,
  mergeHistoryIds,
  mergeQuizResults,
  mergeReviewRecords,
  mergeWordsPreview,
  moveEntriesToCategory,
} from '../lib/customCardsEdit.js'
import { registerCustomWords } from '../data/custom-word-registry.js'
// 文法の系統・実力診断・社会理科の一覧・一覧の確認の処理は、入口を軽くするため後から読む（lib/deferredData.js）。
import { deferredData } from '../lib/deferredData.js'
import {
  createLearningAnalytics,
  learningSkillForItem,
  normalizeLearningAnalytics,
  recordLearningEvent,
  recordLearningEvents,
  reviseLearningEventCorrect,
} from '../lib/learningAnalytics.js'
import { DEFAULT_CONTENT_ORDER, PREVIOUS_DEFAULT_ORDERS, RETIRED_CONTENT_IDS } from '../data/contents.js'
import {
  BATTLE_THEMES,
  battleThemeById,
  normalizeBattleStars,
} from '../lib/battleThemes.js'
import {
  normalizeLegacyStats,
  normalizeLegacyXp,
} from '../lib/legacyProgress.js'
import {
  DEFAULT_BATTLE_STUDENT_ID,
  normalizeBattleStudentId,
} from '../lib/battleCast.js'
import {
  normalizeBattleTraitInvestments,
  raiseBattleTrait,
  resetBattleStudentTraits,
} from '../lib/battleTraits.js'
import {
  normalizeBattleStoryLastDay,
  normalizeBattleStoryStep,
} from '../lib/afterSchoolStory.js'
import {
  INITIAL_UNLOCKED_BATTLE_STUDENT_IDS,
  LEGACY_UNLOCKED_BATTLE_STUDENT_IDS,
  isBattleStudentUnlocked,
  normalizeAfterSchoolBonds,
  normalizeUnlockedBattleStudentIds,
  resolveAfterSchoolReward,
} from '../lib/afterSchoolBonds.js'
import {
  normalizeStoryKeyVisualAlbum,
  recordAfterSchoolEventMemory,
  recordTeacherVictoryMemory,
  storyKeyVisualAlbumFromLegacyBonds,
} from '../lib/storyAlbum.js'
import {
  normalizeVocabHistory,
  prependVocabHistory,
} from '../lib/vocabHistory.js'
import {
  createDragonVeinProgress,
  normalizeDragonVeinProgress,
  recordDragonVeinResult,
} from '../lib/dragonVein.js'
import { learnerDestination } from '../lib/learnerVisibility.js'
import {
  clearCatalogScrollRequest,
  flushCatalogScroll,
  loadCatalogMemory,
  rememberScreenCatalog,
  requestCatalogScroll,
  withRememberedCatalog,
} from '../lib/catalogMemory.js'
import { appHomeForScreen, fallbackDestination } from '../lib/appHome.js'
import {
  createNotebookSet as createNotebookSetState,
  createStarterLearningNotebook,
  deleteNotebookSet as deleteNotebookSetState,
  foldLegacyMyWords,
  foldLegacySavedLists,
  LEGACY_SAVED_LIST_FIELDS,
  forgetNotebookItem,
  mergeNotebookItemRefs,
  notebookRef,
  replaceNotebookItemRef,
  moveNotebookSet as moveNotebookSetState,
  moveNotebookSetItem as moveNotebookSetItemState,
  recordNotebookSetLaunch as recordNotebookSetLaunchState,
  selectNotebookSet as selectNotebookSetState,
  setNotebookItemSaved,
  setNotebookSetRefs as setNotebookSetRefsState,
  updateNotebookItem as updateNotebookItemState,
  updateNotebookSet as updateNotebookSetState,
} from '../lib/learningNotebook.js'
import { updateLearningContentPlan } from '../lib/learningContentPlan.js'
import { wordBookAddAction, wordBookRemoveAction, wordBookSlotAction, wordBookSlotStatus } from '../lib/wordBookSlot.js'
import {
  ALL_PROGRESS_RESET_GROUP_IDS,
  RESET_PRESERVED_PROGRESS_FIELDS,
  RESETTABLE_PROGRESS_FIELDS,
  progressResetFieldsForGroups,
} from '../lib/progressReset.js'
import {
  normalizeContentQuizResults,
  recordContentQuizResult as recordContentQuizResultState,
} from '../lib/contentProgress.js'
import {
  appendReviewMark,
  recentMarksForEntry,
  reviewMarksForEntry,
} from '../lib/reviewHistory.js'
import {
  MAX_SRS_BOX,
  SRS_INTERVAL_DAYS,
} from '../lib/srs.js'
import { scheduleVocabularyReview } from '../lib/vocabScheduler.js'
import { completedSessionDestination } from '../lib/navigationPolicy.js'
import { captureScreenPlace, requestScreenPlace } from '../lib/screenScroll.js'
import {
  applySettingChange,
  effectiveSettings,
  normalizeContentOverrides,
  settingsScopeFor,
} from '../lib/contentSettings.js'
import { appendGrammarReferenceLog, normalizeGrammarReferenceLog } from '../lib/grammarReferenceLog.js'
import { normalizeDiagnosticProgress } from '../lib/diagnosticRun.js'
import { emptyGrammarDiagnostic } from '../lib/grammarDiagnosticEmpty.js'
import { emptySubjectDiagnostics } from '../lib/subjectDiagnosticEmpty.js'
import { appendMathStoryLog, normalizeMathStoryLog } from '../lib/mathStoryLog.js'
import { appendMathExamLog, normalizeMathExamLog } from '../lib/mathExamLog.js'
import { CONVERSATION_QUIZ_DOMAIN, emptyConversationStory, normalizeConversationStory } from '../lib/conversationStoryState.js'
import { appendSubjectPracticeLog, normalizeSubjectPracticeLog } from '../lib/subjectPractice.js'
import { MATH_EXAM_QUIZ_DOMAIN } from '../lib/mathExam.js'
import { MATH_CALC_QUIZ_DOMAIN } from '../lib/mathCalc.js'
import { createAppStorage } from '../lib/appStorage.js'

// ── 学習ロジックの定数 ──────────────────────────────────────────────
// 箱（段階）で間隔をのばす間隔反復。十分に定着した後は60・90・180日の維持復習へ進む。
// 箱と次の復習日は、全教材で vocabScheduler.js の scheduleVocabularyReview が答えの傾向から決める。
const INTERVALS = SRS_INTERVAL_DAYS
const MAX_BOX = MAX_SRS_BOX

const DAY_MS = 86400000

// 国語の語彙の id の頭 → 成績の技能（分野ごと）。src/data/kokugo-vocab/index.js の分野の表と同じ並び。
const KOKUGO_VOCAB_SKILL_BY_PREFIX = Object.freeze({
  kw: 'kokugo_kanji_write',
  kr: 'kokugo_kanji_read',
  yj: 'kokugo_yoji',
  kt: 'kokugo_kotowaza',
  ab: 'kokugo_abstract',
})

// 端末の現地日付を連続した日番号へ変換する。
// UTC の経過時間をそのまま割ると日本では午前9時に日付が変わるため、
// その時点のタイムゾーン差を加味して現地の午前0時で切り替える。

export function localDayIndexAt(
  timestamp = Date.now(),
  timezoneOffsetMinutes = new Date(timestamp).getTimezoneOffset(),
) {
  return Math.floor((timestamp - timezoneOffsetMinutes * 60000) / DAY_MS)
}

const today = (timestamp = Date.now()) => localDayIndexAt(timestamp)

// 保存済みのポータル並び順を正規化：既知のidだけ残し、未登場の新コンテンツを補う。
// 旧ポータルに独立していた英和辞書は英語アプリ内へ移したため、その旧IDを含む保存値は
// 新しい主要6コンテンツの学習順へ一度だけ移行する。移行後のユーザー並べ替えは保持する。
// 古典・漢文・現代文を国語アプリへまとめたとき（2026-12-08）も、その旧IDを含む保存値は新しい既定の並びへ一度だけ移す。
export function normalizeOrder(order) {
  if (Array.isArray(order) && ['eigo-dict', ...RETIRED_CONTENT_IDS].some((id) => order.includes(id))) {
    return [...DEFAULT_CONTENT_ORDER]
  }
  // 前の既定の並びのまま（並べ替えていない）保存された並びも、今の既定の並びへ移す。
  if (Array.isArray(order) && PREVIOUS_DEFAULT_ORDERS.some((previous) => previous.join(',') === order.join(','))) {
    return [...DEFAULT_CONTENT_ORDER]
  }
  const known = new Set(DEFAULT_CONTENT_ORDER)
  const seen = new Set()
  const kept = (Array.isArray(order) ? order : []).filter((id) => known.has(id) && !seen.has(id) && seen.add(id))
  const missing = DEFAULT_CONTENT_ORDER.filter((id) => !seen.has(id))
  const normalized = [...kept]
  normalized.push(...missing)
  return normalized
}

export function normalizeHidden(hidden) {
  const known = new Set(DEFAULT_CONTENT_ORDER)
  return (Array.isArray(hidden) ? hidden : []).filter((id) => known.has(id))
}

const freshStats = () => ({
  xp: 0,
  streak: 0,
  day: null, // 最後に学習した日番号
  todayCount: 0, // 今日の回答数
  answered: 0,
  correct: 0,
})

const DEFAULT_SETTINGS = {
  ttsRate: 0.9,
  ttsVoiceURI: null,
  ttsJapaneseVoiceURI: null,
  showPhonetic: true,
  autoSpeak: true,
  speechRange: SPEECH_RANGE_DEFAULT, // 英単語・熟語・構文の暗記カードで読み上げる範囲（単語のみ／単語・意味／単語・意味・例文・例文の意味）
  dailyGoal: 20,
  sessionSize: 10, // 1回の暗記・テストで出す問題数（進捗表示のタップで変更）
  revealAnswers: false, // 暗記/復習/単語帳で、タップせず最初から意味・語源を表示する
  hideSpelling: false, // 英単語・熟語の暗記で、意味を先に見せ、スペルと発音はカードを開くまで隠す
  autoAdvanceCorrect: true, // テストで正解したら、短い確認時間の後に次の問題へ進む
  vocabMix: VOCAB_MIX_DEFAULT, // 単語の通常セッションで復習と未修をどちらへ寄せるか
  wordSentenceInsert: true, // 英単語の暗記・意味・スペルに10問ごとに10語の文章の問題を差し込むか（画面下部の枠の「出題」で切り替え）
  confirmRounds: CONFIRM_ROUNDS_DEFAULT, // 英単語・熟語の暗記の「確認」でスペルを並べる回数（画面下部の枠の「確認」で1〜5回）
  confirmAdvance: CONFIRM_ADVANCE_DEFAULT, // 「確認」の書き取りの回と回の間の移り方（すぐ・1.5秒・3秒・次へを押す。画面下部の枠の「確認」で選ぶ）
}

export function normalizeSettings(settings) {
  const source = settings && typeof settings === 'object' ? settings : {}
  const normalized = Object.fromEntries(
    Object.entries(DEFAULT_SETTINGS).map(([key, fallback]) => [
      key,
      Object.hasOwn(source, key) ? source[key] : fallback,
    ]),
  )
  normalized.vocabMix = normalizeVocabMix(normalized.vocabMix)
  normalized.wordSentenceInsert = normalized.wordSentenceInsert !== false
  normalized.speechRange = normalizeSpeechRange(normalized.speechRange)
  normalized.confirmRounds = normalizeConfirmRounds(normalized.confirmRounds)
  normalized.confirmAdvance = normalizeConfirmAdvance(normalized.confirmAdvance)
  // 「答えを開いたまま」と「スペルを隠す」は同時に成り立たない。両方ONで届いたら、前からある開いたままを残す。
  normalized.hideSpelling = normalized.hideSpelling === true && normalized.revealAnswers !== true
  // 教材ごとの値。上の各キーは、教材ごとの値が無いときに使う全体の値。
  normalized.byContent = normalizeContentOverrides(source.byContent)
  return normalized
}

function returnNavigationState(st, screen, params = {}) {
  const requested = learnerDestination(screen, params)
  let targetIndex = -1
  for (let index = st.stack.length - 1; index >= 0; index--) {
    if (st.stack[index].screen === requested.screen) {
      targetIndex = index
      break
    }
  }
  const entry = targetIndex >= 0 ? st.stack[targetIndex] : null
  // 戻り先の指定に無い見え方（一覧の表示・絞り込みなど）は、その画面を離れたときの値で補い、
  // 位置も離れたときの所へ戻す。
  const destination = entry
    ? learnerDestination(requested.screen, { ...entry.params, ...requested.params })
    : withRememberedCatalog(requested)
  requestScreenPlace(destination.screen === entry?.screen ? entry.place : null)
  flushCatalogScroll()
  if (entry) clearCatalogScrollRequest()
  else requestCatalogScroll(destination.screen, destination.params)
  return {
    ...destination,
    stack: targetIndex >= 0 ? st.stack.slice(0, targetIndex) : [],
  }
}

// 履歴を一つ戻す。戻った画面は、離れたときの位置に置く。
function previousNavigationState(st) {
  const prev = st.stack[st.stack.length - 1]
  flushCatalogScroll()
  clearCatalogScrollRequest()
  const destination = learnerDestination(prev.screen, prev.params)
  requestScreenPlace(destination.screen === prev.screen ? prev.place : null)
  return {
    ...destination,
    stack: destination.screen === 'home' && prev.screen !== 'home'
      ? []
      : st.stack.slice(0, -1),
  }
}

// 履歴を空にして開き直す画面（アプリのホームなど）は、先頭から見せる。
function freshNavigationState(screen) {
  requestScreenPlace(null)
  flushCatalogScroll()
  clearCatalogScrollRequest()
  return { screen, params: {}, stack: [] }
}

export const createInitialLearningState = () => ({
  srs: {}, // wordId -> { box, correct, wrong, due, last }
  spellingSrs: {}, // 英単語・熟語のスペルのテストの記録（id は srs と同じ。意味のテストと別に数える）
  etymologySrs: {}, // 旧語源専用SRS。既存の保存・同期データを読み戻す互換用。
  kotenSrs: {}, // 古文単語の wordId -> { box, ... }（英単語と別管理。idが衝突しないよう分離）
  kotenGrammarSrs: {}, // 古典文法の grammarId -> { box, ... }
  kotenCultureSrs: {}, // 古典常識の cultureId -> { box, ... }
  kotenInterpretationSrs: {}, // 古典短文の questionId -> { box, ... }
  kanbunVocabSrs: {}, // 漢語の itemId -> { box, ... }
  kanbunGrammarSrs: {}, // 漢文法の itemId -> { box, ... }
  kanbunCultureSrs: {}, // 漢文常識の itemId -> { box, ... }
  kanbunKundokuSrs: {}, // 返り点・訓読ドリルの exerciseId -> { box, ... }
  kanbunReadingSrs: {}, // 漢文の読解の questionId -> { box, ... }
  socialTermSrs: {}, // 社会の重要語句の termId -> { box, ... }
  scienceTermSrs: {}, // 理科の重要語句の termId -> { box, ... }
  kokugoVocabSrs: {}, // 国語の語彙（漢字の書き・読み・四字熟語・ことわざ・抽象語句）の itemId -> { box, ... }
  customCardSrs: {}, // 自作カード（英単語以外のテンプレート）の cardId -> { box, ... }
  customWords: [], // 自作カードのうち英単語のテンプレートのもの（これまでの自作単語）
  customCards: [], // 自作カードのうち英単語以外のテンプレート（古文単語・漢語・その他・一問一答）のもの
  customCategories: [], // 自作カードの分類のうち、自分で作ったカテゴリー（例「2学期中間英語」）
  vocabHistory: [], // 最近検索・参照・単語帳へ入れた英単語ID（新しい順）
  myGrammarList: [], // [writingGrammarId] 英作文で保存した文法カード
  // 全教材のメモ・タグと単語帳。単語帳は最初から「マイ単語」を1冊持つ（ほかの冊と同じ扱い）。
  // 古典・漢文の項目も、以前の登録リストではなく単語帳に入れる。
  learningNotebook: createStarterLearningNotebook(),
  writingProgress: {}, // exerciseId -> { completed, lastText, lastMode, lastDay, bestWords, grammarIds }
  readingsDone: [], // [passageId | literatureId] 読了した長文・名作朗読
  // 文法の参考書の学習日と「理解した／まだまだ」。{ ページID: [{ day, result }, …] }（古い順・1日1件）
  grammarReferenceLog: {},
  mathDone: [], // [problemId] クリアした数学問題
  mathMastery: {}, // unitId -> 最高正答率(0-100) ＝ 理解度
  // 数学の歴史の話の学習日と「理解した／まだまだ」。{ 話ID: [{ day, result }, …] }（古い順・1日1件）
  mathStoryLog: {},
  // 数学の入試演習の問題ごとの記録。{ 問題ID: [{ day, result, seconds }, …] }（古い順・10回まで）
  mathExamLog: {},
  // 会話表現の滞在の記録（終えた場面・会った人・復習を待つ問題・途中の会話）。形は lib/conversationStoryState.js
  conversationStory: emptyConversationStory(),
  contentQuizResults: {}, // SRS外教材の教材ID別・直近テスト結果
  // 社会・理科の演習の問題ごとの記録。{ 問題ID: [{ day, result, seconds }, …] }（古い順・10回まで）
  socialPracticeLog: {},
  sciencePracticeLog: {},
  skillStats: {}, // skill -> { answered, correct, sessions, lastDay } ＝ スキル別テスト結果
  learningAnalytics: createLearningAnalytics(), // 時刻・反復間隔・正誤の匿名集計
  diagnosticHistory: [], // 学習診断の新しい順の結果（最大5件）
  diagnosticAttempt: 0, // 学習診断を開始した回数。問題候補を重複なしで順送りする
  diagnosticProgress: null, // 学習診断の途中の答え（解き終えると null）
  diagnosticSeed: null, // 端末ごとの問題候補の並びを再現する符号なし32bit整数
  engPos: null, // 適応バトルの現在ポジション(0=5級…6=1級, 小数可)。null=未配置（初回に推定）
  // 文法の系統ごとの現在地。{ 系統id: その系統の級配列の添字(小数可) }。
  // 未登録の系統は成績から推定するので、ここには実際に解いた系統だけが載る。
  grammarStrandPos: {},
  // 文法の実力診断。{ current: 受けている診断（範囲・単元ごとの1問目と確かめの2問目）, history: 解き終えた診断の結果 }
  grammarDiagnostic: emptyGrammarDiagnostic(),
  subjectDiagnostics: emptySubjectDiagnostics(), // 社会・理科の実力診断（範囲ごとの受けている回と履歴）
  battleRelicLevel: null, // バトルへ持ち込む取得済み戦利品の解放LV。nullは最新を自動選択
  battleStars: 0, // 旧ゲーム表示との保存互換用スター
  battleXpSpent: 0, // 旧保存データとの往復だけに残す不活性な互換値
  battleThemeId: BATTLE_THEMES[0].id,
  battleStudentId: DEFAULT_BATTLE_STUDENT_ID, // 放課後と魔法の言葉へ同行するクラスメイト
  battleTraitInvestments: {}, // 生徒id -> 五つの星彩パラメータへ配分したポイント
  battleStoryStep: 0, // 日常パートを読み終えた回数。学習評価とは独立
  battleStoryLastDay: null, // 日常パートを最後に表示した学習日。同日中の連続表示を防ぐ
  afterSchoolBonds: {}, // 生徒id -> { points, visits }。放課後分岐で育つ関係性
  unlockedBattleStudentIds: [...INITIAL_UNLOCKED_BATTLE_STUDENT_IDS], // 出会いイベントを終え、共闘できる生徒
  storyKeyVisualAlbum: { events: [], teacherVictories: [] }, // 出会いイベント・先生戦の振り返り
  dragonVeinProgress: createDragonVeinProgress(), // 龍脈五地点と日常の歪みを修復した記録
  portalOrder: [...DEFAULT_CONTENT_ORDER], // ポータルのタイル並び順（コンテンツid配列）
  portalHidden: [], // ポータルで非表示にしたコンテンツid
  stats: freshStats(),
  settings: { ...DEFAULT_SETTINGS },
})

export { RESET_PRESERVED_PROGRESS_FIELDS }

// 全選択・部分選択リセットの単一実行口。
// 対象項目は progressReset.js で保存契約と全件照合してから初期値へ戻す。
export function resetProgressState(
  current = {},
  groupIds = ALL_PROGRESS_RESET_GROUP_IDS,
) {
  const fields = progressResetFieldsForGroups(groupIds)
  if (!fields.length) return {}
  const fresh = createInitialLearningState()
  return {
    ...Object.fromEntries(fields.map((field) => [field, fresh[field]])),
    ...(fields.length === RESETTABLE_PROGRESS_FIELDS.length
      ? { quizSession: null, interruptedSession: null }
      : {}),
  }
}

function applyReview(
  srs,
  stats,
  wordId,
  result,
  timestamp = Date.now(),
) {
  const day = localDayIndexAt(timestamp)
  const prev = srs[wordId] ?? { box: 0, correct: 0, wrong: 0, due: day, last: null }
  const activity = result === 'remembered' || result === 'forgot' ? 'memory' : 'test'
  const remembered = result === 'correct' || result === 'remembered'
  const previousMarks = reviewMarksForEntry(prev)
  const memory = {
    passes: Math.max(0, Number(prev.memory?.passes) || 0),
    remembered: Math.max(0, Number(prev.memory?.remembered) || 0),
    forgot: Math.max(0, Number(prev.memory?.forgot) || 0),
    lastAt: Number.isFinite(prev.memory?.lastAt) ? prev.memory.lastAt : null,
    lastHour: Number.isInteger(prev.memory?.lastHour) ? prev.memory.lastHour : null,
    lastJudgment: ['remembered', 'forgot'].includes(prev.memory?.lastJudgment)
      ? prev.memory.lastJudgment
      : null,
    marks: previousMarks.memory,
  }
  const test = {
    attempts: Math.max(0, Number(prev.test?.attempts) || 0),
    correct: Math.max(0, Number(prev.test?.correct) || 0),
    wrong: Math.max(0, Number(prev.test?.wrong) || 0),
    unknown: Math.max(0, Number(prev.test?.unknown) || 0),
    lastAt: Number.isFinite(prev.test?.lastAt) ? prev.test.lastAt : null,
    lastResult: ['correct', 'wrong', 'unknown'].includes(prev.test?.lastResult)
      ? prev.test.lastResult
      : null,
    marks: previousMarks.test,
  }

  const nextMemory = activity === 'memory'
    ? {
        passes: memory.passes + 1,
        remembered: memory.remembered + (remembered ? 1 : 0),
        forgot: memory.forgot + (remembered ? 0 : 1),
        lastAt: timestamp,
        lastHour: new Date(timestamp).getHours(),
        lastJudgment: remembered ? 'remembered' : 'forgot',
        marks: appendReviewMark(memory.marks, remembered),
      }
    : memory
  const nextTest = activity === 'test'
    ? {
        attempts: test.attempts + 1,
        correct: test.correct + (result === 'correct' ? 1 : 0),
        wrong: test.wrong + (result === 'wrong' ? 1 : 0),
        unknown: test.unknown + (result === 'unknown' ? 1 : 0),
        lastAt: timestamp,
        lastResult: ['correct', 'wrong', 'unknown'].includes(result) ? result : 'unknown',
        marks: appendReviewMark(test.marks, result === 'correct'),
      }
    : test

  const updatedEntry = {
    ...prev,
    correct: Math.max(0, Number(prev.correct) || 0) + (remembered ? 1 : 0),
    wrong: Math.max(0, Number(prev.wrong) || 0) + (remembered ? 0 : 1),
    last: day,
    lastAt: timestamp,
    firstAt: Number.isFinite(prev.firstAt) ? prev.firstAt : timestamp,
    memory: nextMemory,
    test: nextTest,
    // 暗記とテストを通した直近の答え。何度もまちがえているか・続けて覚えているか（傾向）を読む。
    recent: appendReviewMark(recentMarksForEntry(prev), remembered),
  }
  // 箱と次の復習日は全教材で同じ決め方（同じ日のくり返しでは箱を上げない・答えの傾向で間隔を変える）。
  const schedule = scheduleVocabularyReview({
    previousEntry: prev,
    updatedEntry,
    result,
    timestamp,
    day,
  })
  const box = schedule.box
  const next = {
    ...updatedEntry,
    box,
    due: schedule.due,
  }

  // ── stats / streak / 今日のカウント ──
  const s = { ...stats }
  if (s.day !== day) {
    s.streak = s.day === day - 1 ? s.streak + 1 : 1
    s.todayCount = 0
    s.day = day
  }
  s.todayCount += 1
  s.answered += 1
  if (remembered) s.correct += 1
  return {
    srs: { ...srs, [wordId]: next },
    stats: s,
    reviewMeta: {
      beforeBox: prev.box ?? 0,
      afterBox: box,
      gapHours: Number.isFinite(prev.lastAt)
        ? Math.max(0, (timestamp - prev.lastAt) / 3600000)
        : null,
      repetitions: next.correct + next.wrong,
      itemId: wordId,
      activity,
      memoryPasses: nextMemory.passes,
      memoryHour: nextMemory.lastHour,
    },
  }
}

const isCorrectResult = (result) => result === 'correct' || result === 'remembered'

/**
 * 暗記・テストの1回答を記録し、あとで選び直すときの控え（receipt）も作る。
 * 控えには、答える前の記録（before）・答えた時刻・学習分析へ入れた内容を持たせる。
 */
function recordReviewState(st, { field, itemId, result, skill }) {
  const timestamp = Date.now()
  const { srs, stats, reviewMeta } = applyReview(
    st[field],
    st.stats,
    itemId,
    result,
    timestamp,
  )
  const correct = isCorrectResult(result)
  const event = { skill, inputs: 1, scored: 1, correct: correct ? 1 : 0, ...reviewMeta }
  return {
    patch: {
      [field]: srs,
      stats,
      learningAnalytics: recordLearningEvent(st.learningAnalytics, event, timestamp),
    },
    receipt: {
      field,
      itemId,
      before: st[field]?.[itemId],
      result,
      correct,
      at: timestamp,
      event,
    },
  }
}

// 英作文1本の完成を、今日の学習回数・連続日数へ反映する。
function awardWriting(stats, timestamp = Date.now()) {
  const day = localDayIndexAt(timestamp)
  const next = { ...stats }
  if (next.day !== day) {
    next.streak = next.day === day - 1 ? next.streak + 1 : 1
    next.todayCount = 0
    next.day = day
  }
  next.todayCount += 1
  next.answered += 1
  next.correct += 1
  return next
}

// 記録（SRS）のように「ID → 記録」の形で持つ保存かどうか。
const isPlainRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

// 自作カード：英単語・カード・カテゴリーをまとめてそろえる（以前の自作単語は教科「英語」の英単語のカードに、
// 以前のテンプレート「用語と意味」「用語・意味・解説」のカードは「その他」になる）。
function settledCustomLibrary(state) {
  const customLibrary = normalizeCustomLibrary({
    words: state.customWords,
    cards: state.customCards,
    categories: state.customCategories,
  })
  return {
    customWords: customLibrary.words,
    customCards: customLibrary.cards,
    customCategories: customLibrary.categories,
    customCardSrs: isPlainRecord(state.customCardSrs) ? state.customCardSrs : {},
  }
}

/**
 * 端末の保存を読み戻して今の状態へ重ねる（zustand の persist の merge）。
 * migrate は保存の版が古いときにしか通らないので、自作カードは版が同じでも読み戻すたびにそろえる。
 */
export function mergePersistedState(persistedState, currentState) {
  const merged = { ...currentState, ...(isPlainRecord(persistedState) ? persistedState : {}) }
  // 保存の版が同じ記録は migrate を通らない。会話表現の記録は、あとから足した欄がない形でも読めるように、読み戻すたびにそろえる。
  return { ...merged, conversationStory: normalizeConversationStory(merged.conversationStory), ...settledCustomLibrary(merged) }
}

export function migratePersistedState(persistedState) {
  const state = { ...(persistedState ?? {}) }
  // v1 に保存されていた廃止済みコンテンツの状態を、初回起動時に取り除く。
  delete state.vnCleared
  state.settings = normalizeSettings(state.settings)
  state.portalOrder = normalizeOrder(state.portalOrder)
  state.portalHidden = normalizeHidden(state.portalHidden)
  state.vocabHistory = normalizeVocabHistory(state.vocabHistory)
  // 以前の「マイ単語」（myList）と古典・漢文の登録リストは、単語帳へ移してから保存配列を捨てる。
  state.learningNotebook = foldLegacySavedLists(
    foldLegacyMyWords(state.learningNotebook, state.myList),
    state,
  )
  delete state.myList
  for (const field of LEGACY_SAVED_LIST_FIELDS) delete state[field]
  Object.assign(state, settledCustomLibrary(state))
  state.learningAnalytics = normalizeLearningAnalytics(state.learningAnalytics)
  state.contentQuizResults = normalizeContentQuizResults(state.contentQuizResults)
  state.mathExamLog = normalizeMathExamLog(state.mathExamLog)
  state.conversationStory = normalizeConversationStory(state.conversationStory)
  state.socialPracticeLog = normalizeSubjectPracticeLog(state.socialPracticeLog)
  state.sciencePracticeLog = normalizeSubjectPracticeLog(state.sciencePracticeLog)
  state.stats = { ...freshStats(), ...normalizeLegacyStats(state.stats) }
  state.battleStars = normalizeBattleStars(state.battleStars)
  state.battleXpSpent = normalizeLegacyXp(state.battleXpSpent)
  state.battleThemeId = battleThemeById(
    state.battleThemeId,
    state.battleStars,
  ).id
  state.battleStudentId = normalizeBattleStudentId(state.battleStudentId)
  state.battleTraitInvestments = normalizeBattleTraitInvestments(
    state.battleTraitInvestments,
    state.battleStars,
  )
  state.battleStoryStep = normalizeBattleStoryStep(state.battleStoryStep)
  state.battleStoryLastDay = normalizeBattleStoryLastDay(state.battleStoryLastDay)
  state.afterSchoolBonds = normalizeAfterSchoolBonds(state.afterSchoolBonds)
  const hadUnlockedStudents = Array.isArray(state.unlockedBattleStudentIds)
  state.unlockedBattleStudentIds = normalizeUnlockedBattleStudentIds(
    hadUnlockedStudents
      ? [...state.unlockedBattleStudentIds, state.battleStudentId]
      : LEGACY_UNLOCKED_BATTLE_STUDENT_IDS,
    { legacyFallback: !hadUnlockedStudents },
  )
  state.storyKeyVisualAlbum = state.storyKeyVisualAlbum
    ? normalizeStoryKeyVisualAlbum(state.storyKeyVisualAlbum)
    : storyKeyVisualAlbumFromLegacyBonds(state.afterSchoolBonds)
  state.dragonVeinProgress = normalizeDragonVeinProgress(state.dragonVeinProgress)
  return state
}

// 進捗コードから復元する永続項目を一括で組み立てる。
// importCode 内へ項目を散らさず、永続項目一覧との全件照合を可能にする。
export function progressStateFromPayload(payload = {}) {
  const customLibrary = normalizeCustomLibrary({
    words: payload.customWords,
    cards: payload.customCards,
    categories: payload.customCategories,
  })
  const battleStars = normalizeBattleStars(payload.battleStars)
  const stats = { ...freshStats(), ...normalizeLegacyStats(payload.stats) }
  const battleStudentId = normalizeBattleStudentId(payload.battleStudentId)
  const unlockedBattleStudentIds = normalizeUnlockedBattleStudentIds(
    Array.isArray(payload.unlockedBattleStudentIds)
      ? [...payload.unlockedBattleStudentIds, battleStudentId]
      : LEGACY_UNLOCKED_BATTLE_STUDENT_IDS,
    { legacyFallback: !Array.isArray(payload.unlockedBattleStudentIds) },
  )
  return {
    srs: payload.srs ?? {},
    spellingSrs: isPlainRecord(payload.spellingSrs) ? payload.spellingSrs : {},
    etymologySrs: payload.etymologySrs ?? {},
    kotenSrs: payload.kotenSrs ?? {},
    kotenGrammarSrs: payload.kotenGrammarSrs ?? {},
    kotenCultureSrs: payload.kotenCultureSrs ?? {},
    kotenInterpretationSrs: payload.kotenInterpretationSrs ?? {},
    kanbunVocabSrs: payload.kanbunVocabSrs ?? {},
    kanbunGrammarSrs: payload.kanbunGrammarSrs ?? {},
    kanbunCultureSrs: payload.kanbunCultureSrs ?? {},
    kanbunKundokuSrs: payload.kanbunKundokuSrs ?? {},
    kanbunReadingSrs: payload.kanbunReadingSrs ?? {},
    socialTermSrs: payload.socialTermSrs ?? {},
    scienceTermSrs: payload.scienceTermSrs ?? {},
    kokugoVocabSrs: payload.kokugoVocabSrs ?? {},
    customCardSrs: isPlainRecord(payload.customCardSrs) ? payload.customCardSrs : {},
    customWords: customLibrary.words,
    customCards: customLibrary.cards,
    customCategories: customLibrary.categories,
    vocabHistory: normalizeVocabHistory(payload.vocabHistory),
    myGrammarList: payload.myGrammarList ?? [],
    // 以前の進捗コードの「マイ単語」（myList）と古典・漢文の登録リストは、単語帳へ移して読み込む。
    learningNotebook: foldLegacySavedLists(
      foldLegacyMyWords(payload.learningNotebook, payload.myList),
      payload,
    ),
    writingProgress: payload.writingProgress ?? {},
    readingsDone: payload.readingsDone ?? [],
    grammarReferenceLog: normalizeGrammarReferenceLog(payload.grammarReferenceLog),
    mathDone: payload.mathDone ?? [],
    mathMastery: payload.mathMastery ?? {},
    mathStoryLog: normalizeMathStoryLog(payload.mathStoryLog),
    mathExamLog: normalizeMathExamLog(payload.mathExamLog),
    contentQuizResults: normalizeContentQuizResults(payload.contentQuizResults),
    socialPracticeLog: normalizeSubjectPracticeLog(payload.socialPracticeLog),
    sciencePracticeLog: normalizeSubjectPracticeLog(payload.sciencePracticeLog),
    conversationStory: normalizeConversationStory(payload.conversationStory),
    skillStats: payload.skillStats ?? {},
    learningAnalytics: normalizeLearningAnalytics(payload.learningAnalytics),
    diagnosticHistory: payload.diagnosticHistory ?? [],
    diagnosticAttempt: payload.diagnosticAttempt ?? 0,
    diagnosticSeed: payload.diagnosticSeed ?? null,
    diagnosticProgress: normalizeDiagnosticProgress(payload.diagnosticProgress),
    engPos: payload.engPos ?? null,
    grammarStrandPos: payload.grammarStrandPos ?? {},
    grammarDiagnostic: deferredData().normalizeGrammarDiagnostic(payload.grammarDiagnostic),
    subjectDiagnostics: deferredData().normalizeSubjectDiagnostics(payload.subjectDiagnostics),
    battleRelicLevel: payload.battleRelicLevel ?? null,
    battleStars,
    battleXpSpent: normalizeLegacyXp(payload.battleXpSpent),
    battleThemeId: battleThemeById(payload.battleThemeId, battleStars).id,
    battleStudentId,
    battleTraitInvestments: normalizeBattleTraitInvestments(
      payload.battleTraitInvestments,
      battleStars,
    ),
    battleStoryStep: normalizeBattleStoryStep(payload.battleStoryStep),
    battleStoryLastDay: normalizeBattleStoryLastDay(payload.battleStoryLastDay),
    afterSchoolBonds: normalizeAfterSchoolBonds(payload.afterSchoolBonds),
    unlockedBattleStudentIds,
    storyKeyVisualAlbum: payload.storyKeyVisualAlbum
      ? normalizeStoryKeyVisualAlbum(payload.storyKeyVisualAlbum)
      : storyKeyVisualAlbumFromLegacyBonds(payload.afterSchoolBonds),
    dragonVeinProgress: normalizeDragonVeinProgress(payload.dragonVeinProgress),
    portalOrder: normalizeOrder(payload.portalOrder),
    portalHidden: normalizeHidden(payload.portalHidden),
    stats,
    settings: normalizeSettings(payload.settings),
  }
}

export const useStore = create(
  persist(
    (set, get) => ({
      // ── ナビゲーション（永続化しない） ──
      // 起動時はポータル（コンテンツ選択）。各コンテンツに入ると 'home' 等へ。
      screen: 'portal',
      params: {},
      stack: [],
      speechSettingsOpen: false,
      speechSettingsRequest: 'menu',
      openSpeechSettings: (request = 'menu') => set({
        speechSettingsOpen: true,
        speechSettingsRequest: request,
      }),
      closeSpeechSettings: () => set({
        speechSettingsOpen: false,
        speechSettingsRequest: 'menu',
      }),
      navigate: (screen, params = {}) =>
        set((st) => {
          // 一覧を確認のある画面は、前に見ていた見え方（しぼり込み・隠した行など）を補って開く（lib/catalogMemory.js）。
          const destination = withRememberedCatalog(learnerDestination(screen, params))
          // 離れる画面の位置を履歴に残し、新しく開く画面は先頭から見せる。
          const place = captureScreenPlace()
          requestScreenPlace(null)
          // 一覧を確認を開くときは、前に中断した場所へ置く（AppShell が中身を描けてから置く）。
          flushCatalogScroll()
          requestCatalogScroll(destination.screen, destination.params)
          if (destination.screen === 'home' && screen !== 'home') {
            return { ...destination, stack: [] }
          }
          return {
            ...destination,
            stack: [
              ...st.stack,
              { screen: st.screen, params: st.params, ...(place ? { place } : {}) },
            ].slice(-20),
          }
        }),
      // 同じ画面内の一覧条件だけを更新する。履歴は増やさず、次の画面から
      // 戻ったときに現在選んでいる教材の一覧へ正しく復元できるようにする。
      replaceParams: (params = {}) => set({ params }),
      // 完了画面から選択画面へ戻るとき、終了済みの学習・結果画面を履歴へ残さない。
      // 同じ画面が履歴にあれば、その直前までを復元する。
      returnTo: (screen, params = {}) =>
        set((st) => returnNavigationState(st, screen, params)),
      exitSessionResult: () =>
        set((st) => {
          const destination = completedSessionDestination(st.params)
          return returnNavigationState(st, destination.screen, destination.params)
        }),
      back: () =>
        set((st) => {
          if (st.screen === 'sessionResult') {
            const destination = completedSessionDestination(st.params)
            return returnNavigationState(st, destination.screen, destination.params)
          }
          if (st.params?.returnTo?.screen) {
            return returnNavigationState(
              st,
              st.params.returnTo.screen,
              st.params.returnTo.params ?? {},
            )
          }
          // 履歴なしで開いた画面は、そのアプリのホームへ戻す
          // （英語なら英語アプリ、古文なら古文のホーム、古文のホームなら国語アプリ）。
          if (!st.stack.length) {
            const destination = fallbackDestination(st.screen, st.params)
            return destination ? freshNavigationState(destination) : {}
          }
          return previousNavigationState(st)
        }),
      // AppShell の共通「戻る」。通常は履歴を一つ戻し、直接開いた
      // トップ階層ではスタディアプリの入口へ戻す。
      globalBack: () =>
        set((st) => {
          if (st.screen === 'sessionResult') {
            const destination = completedSessionDestination(st.params)
            return returnNavigationState(st, destination.screen, destination.params)
          }
          if (st.params?.returnTo?.screen) {
            return returnNavigationState(
              st,
              st.params.returnTo.screen,
              st.params.returnTo.params ?? {},
            )
          }
          if (!st.stack.length) {
            // 画面内の「やめる」と同じ戻り先にそろえる。
            const destination = fallbackDestination(st.screen, st.params)
            return destination ? freshNavigationState(destination) : {}
          }
          return previousNavigationState(st)
        }),
      returnToAfterSchoolChronicle: () => set(() => freshNavigationState('home')),
      goHome: () => set(() => freshNavigationState('home')),
      // いま見ている画面のアプリのホームへ。上部バーの「◯◯アプリ」から使う。
      goAppHome: () => set((st) => freshNavigationState(appHomeForScreen(st.screen, st.params).screen)),
      // 各アプリのホームへ直接移動する（履歴は初期化）。
      goHomeScreen: (screen) => set(() => freshNavigationState(screen)),
      goPortal: () => set(() => freshNavigationState('portal')),

      // ── 進行中の単語暗記／テストの一時退避（永続化しない） ──
      // 辞書・語源などの参考画面を開いて戻るとき、deck・進行位置・結果を
      // 失わないようここへ退避→復元する。旧保存契約のフィールド名はそのまま使う。
      quizSession: null,
      saveQuizSession: (session) => set({ quizSession: session }),
      clearQuizSession: () => set({ quizSession: null }),

      // ── 途中でやめたテストの途中経過（永続化しない） ──
      // 各テスト画面が「その分野・答えた数・正解数」を預け、画面が変わった
      // ところで一度だけ学習記録へ残す。最後まで進んだ場合と、辞書などを見る
      // ために続きを退避した場合は画面側が預けを外すので、二重に数えない。
      interruptedSession: null,
      keepInterruptedSession: (session) => set({ interruptedSession: session }),
      commitInterruptedSession: () => {
        const st = get()
        const session = st.interruptedSession
        if (!session || session.screen === st.screen) return
        set({ interruptedSession: null })
        if (!session.skill || !(session.answered > 0)) return
        st.recordSkillResult(session.skill, session.correct, session.answered, {
          trackLearning: false,
        })
      },

      // ── 学習state（永続化する） ──
      ...createInitialLearningState(),

      // 回答を記録し、選び直しに使う控えを返す（reviseReview へ渡す）。
      review: (wordId, result, skillHint = null) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, {
            field: 'srs',
            itemId: wordId,
            result,
            skill: learningSkillForItem(wordId, skillHint),
          })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // スペルのテスト（つづりの並び替え）の答え。意味のテストの記録（srs）と別の欄に残す。
      reviewSpelling: (itemId, result, skillHint = null) => {
        if (!itemId) return null
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, {
            field: 'spellingSrs',
            itemId,
            result,
            skill: learningSkillForItem(itemId, skillHint),
          })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 前へ戻って答えを選び直したとき。その問題を答える前の記録へ戻してから新しい答えだけを記録し、
      // 正解数も入れ替える（回答数・学習時間は最初の回答のまま）。同じ問題を二重に数えない。
      reviseReview: (receipt, result) => {
        if (!receipt?.field || !receipt.itemId || !result || receipt.result === result) return receipt
        let next = receipt
        set((st) => {
          const base = { ...(st[receipt.field] ?? {}) }
          if (receipt.before === undefined) delete base[receipt.itemId]
          else base[receipt.itemId] = receipt.before
          const { srs } = applyReview(
            base,
            st.stats,
            receipt.itemId,
            result,
            Date.now(),
          )
          const correct = isCorrectResult(result)
          const delta = (correct ? 1 : 0) - (receipt.correct ? 1 : 0)
          next = { ...receipt, result, correct }
          return {
            [receipt.field]: srs,
            stats: delta
              ? { ...st.stats, correct: Math.max(0, (Number(st.stats.correct) || 0) + delta) }
              : st.stats,
            learningAnalytics: reviseLearningEventCorrect(
              st.learningAnalytics,
              receipt.event,
              delta,
              receipt.at,
            ),
          }
        })
        return next
      },

      // 旧版の語源専用SRSを読み戻すために残す互換操作。現行の学習者向け画面は
      // vocabStudy だけを使い、語源から覚えた結果も単語SRSへ記録する。
      reviewEtymology: (packId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'etymologySrs', itemId: packId, result, skill: 'etymology' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 古文単語の復習（英単語と同じLeitnerロジックを別srsで使う）。
      reviewKoten: (wordId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'kotenSrs', itemId: wordId, result, skill: 'koten' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 古典文法も「暗記→テスト」を同じLeitner間隔でつなぐ。
      reviewKotenGrammar: (grammarId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'kotenGrammarSrs', itemId: grammarId, result, skill: 'koten_grammar' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 社会・理科の重要語句。暗記カードと語句テストを同じ記録（教科ごと）でつなぐ。
      reviewSubjectTerm: (subject, termId, result) => {
        const meta = deferredData().SUBJECTS[subject]
        if (!meta) return null
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: meta.termSrsField, itemId: termId, result, skill: meta.termSkill })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 古典常識も本文で思い出せるよう、暗記と入試型問題を同じSRSでつなぐ。
      reviewKotenCulture: (cultureId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'kotenCultureSrs', itemId: cultureId, result, skill: 'koten_culture' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 国語の語彙（5分野）は1つの記録にまとめ、id の頭（kw・kr・yj・kt・ab）で分野を分ける。暗記とテストを同じ記録でつなぐ。
      reviewKokugoVocab: (itemId, result) => {
        if (!itemId) return null
        // id の頭が分からないとき（ふつうは起きない。記録の形を確かめるテストなど）は、漢字の書きとして数える。
        const skill = KOKUGO_VOCAB_SKILL_BY_PREFIX[String(itemId).split('-')[0]] ?? KOKUGO_VOCAB_SKILL_BY_PREFIX.kw
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'kokugoVocabSrs', itemId, result, skill })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 古典短文解釈も、問題ごとに同じ間隔反復で復習時期を管理する。
      reviewKotenInterpretation: (questionId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'kotenInterpretationSrs', itemId: questionId, result, skill: 'koten_reading' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 漢文の三主分野は保存領域を分離し、同じ間隔反復ロジックで暗記とテストをつなぐ。
      reviewKanbun: (domain, itemId, result) => {
        const config = {
          vocab: { field: 'kanbunVocabSrs', skill: 'kanbun_vocab' },
          grammar: { field: 'kanbunGrammarSrs', skill: 'kanbun_grammar' },
          culture: { field: 'kanbunCultureSrs', skill: 'kanbun_culture' },
        }[domain]
        if (!config || !itemId) return null
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: config.field, itemId, result, skill: config.skill })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      reviewKanbunKundoku: (exerciseId, result) => {
        if (!exerciseId) return null
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, {
            field: 'kanbunKundokuSrs',
            itemId: exerciseId,
            result,
            skill: 'kanbun_kundoku',
          })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      reviewKanbunReading: (questionId, result) => {
        if (!questionId) return null
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, {
            field: 'kanbunReadingSrs',
            itemId: questionId,
            result,
            skill: 'kanbun_reading',
          })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // 一覧の連続スワイプも、各教材の暗記・テスト画面と同じ書き込み口を使う。
      // 新しい進捗領域を作らず、進捗コード・クラウド同期・リセットとの互換を保つ。
      reviewLearningContent: (contentId, itemId, result) => {
        const command = deferredData().learningContentCatalogReviewCommand(contentId, itemId, result)
        const action = command ? get()[command.action] : null
        if (typeof action !== 'function') return false
        action(...command.args)
        return true
      },

      recordVocabHistory: (wordId) =>
        set((st) => ({
          vocabHistory: prependVocabHistory(st.vocabHistory, [wordId]),
        })),

      clearVocabHistory: () => set({ vocabHistory: [] }),

      // ── 自作カード ──
      // 保存は一覧まるごとの入れ替えで行う。辞書側・カードの引き当て表は
      // ストアの購読（下部）で更新するので、ここでは持ち物だけを更新する。
      // 英単語のテンプレートは自作単語（customWords）、ほかのテンプレートはカード（customCards）として持つ。
      saveCustomWord: (input) => {
        let result = { id: null, status: 'invalid' }
        set((st) => {
          const next = upsertCustomWord(st.customWords, input)
          result = { id: next.id, status: next.status }
          return next.status === 'saved' ? { customWords: next.words } : {}
        })
        return result
      },

      // 消した語は、単語帳・メモ・辞書履歴・暗記とテストの記録からも一緒に外す（まとめて消すのと同じ片付け）。
      deleteCustomWord: (id) => get().deleteCustomEntries({ wordIds: [id] }),

      saveCustomCard: (input) => {
        let result = { id: null, status: 'invalid' }
        set((st) => {
          const next = upsertCustomCard(st.customCards, input)
          result = { id: next.id, status: next.status }
          return next.status === 'saved' ? { customCards: next.cards } : {}
        })
        return result
      },

      deleteCustomCard: (id) => get().deleteCustomEntries({ cardIds: [id] }),

      /**
       * 選んだカードをまとめて消す（自作カードの編集）。単語帳・メモ・辞書の履歴・暗記とテストの記録からも外す。
       * 戻り値 { deletedCount }。
       */
      deleteCustomEntries: ({ wordIds = [], cardIds = [] } = {}) => {
        let result = { deletedCount: 0 }
        set((st) => {
          const words = new Set(wordIds.filter((id) => st.customWords.some((word) => word.id === id)))
          const cards = new Set(cardIds.filter((id) => st.customCards.some((card) => card.id === id)))
          if (!words.size && !cards.size) return {}
          let learningNotebook = st.learningNotebook
          for (const id of words) learningNotebook = forgetNotebookItem(learningNotebook, 'vocab', id)
          for (const id of cards) learningNotebook = forgetNotebookItem(learningNotebook, 'customCards', id)
          result = { deletedCount: words.size + cards.size }
          return {
            customWords: st.customWords.filter((word) => !words.has(word.id)),
            customCards: st.customCards.filter((card) => !cards.has(card.id)),
            vocabHistory: st.vocabHistory.filter((id) => !words.has(id)),
            srs: dropReviewRecords(st.srs, [...words]),
            spellingSrs: dropReviewRecords(st.spellingSrs, [...words]),
            customCardSrs: dropReviewRecords(st.customCardSrs, [...cards]),
            contentQuizResults: dropQuizResults(st.contentQuizResults, CUSTOM_CARD_QUIZ_DOMAIN, [...cards]),
            learningNotebook,
          }
        })
        return result
      },

      /**
       * 選んだカードを別の分類へ移す（自作カードの編集）。category は教科の分類か、ある作ったカテゴリー。
       * ID は変えないので、記録・単語帳・メモはそのまま残る。戻り値 { status: 'moved' | 'invalid', movedCount }。
       */
      moveCustomEntries: ({ wordIds = [], cardIds = [], category } = {}) => {
        let result = { status: 'invalid', movedCount: 0 }
        set((st) => {
          if (!findCustomCategory(st.customCategories, category)) return {}
          const moved = moveEntriesToCategory(
            { words: st.customWords, cards: st.customCards },
            { wordIds, cardIds, category },
          )
          result = { status: 'moved', movedCount: moved.movedCount }
          return moved.movedCount ? { customWords: moved.words, customCards: moved.cards } : {}
        })
        return result
      },

      /**
       * 同じテンプレートのカード（kind: 'word' は英単語どうし、'card' はほかのテンプレート）を、残すカード（targetId）へ統合する。
       * 中身は lib/customCardsEdit.js の決まりでまとめ（消さない）、暗記とテストの記録・テストの結果・単語帳・メモ・
       * 辞書の履歴を残すカードへ寄せて、ほかのカードを消す。戻り値 { status: 'merged' | 'invalid', id, mergedCount }。
       */
      mergeCustomEntries: ({ kind, targetId, sourceIds = [] } = {}) => {
        let result = { status: 'invalid', id: null, mergedCount: 0 }
        set((st) => {
          const english = kind === 'word'
          const list = english ? st.customWords : st.customCards
          const ids = [targetId, ...sourceIds.filter((id) => id !== targetId)]
          const picked = [...new Set(ids)].map((id) => list.find((item) => item.id === id)).filter(Boolean)
          if (picked.length < 2 || picked[0].id !== targetId) return {}
          if (mergeBlocker(picked.map((entry) => ({ kind: english ? 'word' : 'card', entry })))) return {}
          const preview = english ? mergeWordsPreview(picked, targetId) : mergeCardsPreview(picked, targetId)
          const merged = english ? preview?.word : preview?.card
          if (!merged) return {}
          const sources = picked.slice(1).map((item) => item.id)
          const sourceSet = new Set(sources)
          const nextList = list
            .filter((item) => !sourceSet.has(item.id))
            .map((item) => (item.id === targetId ? merged : item))
          const domain = english ? 'vocab' : 'customCards'
          const learningNotebook = mergeNotebookItemRefs(
            st.learningNotebook,
            sources.map((id) => notebookRef(domain, id)),
            notebookRef(domain, targetId),
          )
          result = { status: 'merged', id: targetId, mergedCount: sources.length }
          if (english) {
            return {
              customWords: nextList,
              srs: mergeReviewRecords(st.srs, targetId, sources),
              spellingSrs: mergeReviewRecords(st.spellingSrs, targetId, sources),
              vocabHistory: mergeHistoryIds(st.vocabHistory, targetId, sources),
              learningNotebook,
            }
          }
          return {
            customCards: nextList,
            customCardSrs: mergeReviewRecords(st.customCardSrs, targetId, sources),
            contentQuizResults: mergeQuizResults(st.contentQuizResults, CUSTOM_CARD_QUIZ_DOMAIN, targetId, sources),
            learningNotebook,
          }
        })
        return result
      },

      /**
       * 登録欄から保存する単一入口。template が英単語なら自作単語、ほかはカードとして保存する。
       * previous（{ kind: 'word' | 'card', id }）は書き換えるカード。英単語とほかのテンプレートの間で変えたときは、
       * 新しいカードを作ってから元のカードを消し、単語帳・メモは新しいカードへ付け替える。
       * status は saved / invalid（必須の欄が空）/ full（上限）。
       */
      saveCustomEntry: ({ template, category, values, previous = null }) => {
        let result = { id: null, kind: null, status: 'invalid' }
        set((st) => {
          const english = template === ENGLISH_TEMPLATE_ID
          const kind = english ? 'word' : 'card'
          const sameKind = previous?.kind === kind
          const next = english
            ? upsertCustomWord(st.customWords, { ...customWordInput(values, category), id: sameKind ? previous.id : undefined })
            : upsertCustomCard(st.customCards, { ...customCardInput(template, values, category), id: sameKind ? previous.id : undefined })
          result = { id: next.id, kind, status: next.status }
          if (next.status !== 'saved') return {}
          const patch = english ? { customWords: next.words } : { customCards: next.cards }
          if (!previous?.id || sameKind) return patch
          // 英単語とほかのテンプレートの間で変えた：元のカードを消し、単語帳・メモを新しいカードへ。
          const fromRef = notebookRef(previous.kind === 'word' ? 'vocab' : 'customCards', previous.id)
          const toRef = notebookRef(english ? 'vocab' : 'customCards', next.id)
          return {
            ...patch,
            ...(previous.kind === 'word'
              ? {
                  customWords: removeCustomWord(st.customWords, previous.id),
                  vocabHistory: st.vocabHistory.filter((wordId) => wordId !== previous.id),
                }
              : { customCards: removeCustomCard(st.customCards, previous.id) }),
            learningNotebook: replaceNotebookItemRef(st.learningNotebook, fromRef, toRef),
          }
        })
        return result
      },

      /**
       * 写真から作ったカードを、同じテンプレート・同じ分類でまとめて登録する。entries は登録欄の中身（lib/customEntryForm.js）の並び。
       * 必須の欄が空のもの・上限を超えた分は入れない。戻り値 { kind: 'word' | 'card', ids（entries と同じ順。入れなかったものは null）,
       * fullCount, invalidCount }。
       */
      addCustomEntries: ({ template, category, entries = [] }) => {
        const english = template === ENGLISH_TEMPLATE_ID
        let result = { kind: english ? 'word' : 'card', ids: entries.map(() => null), fullCount: 0, invalidCount: entries.length }
        set((st) => {
          if (!findCustomCategory(st.customCategories, category)) return {}
          if (english) {
            const next = appendCustomWords(st.customWords, entries.map((values) => customWordInput(values, category)))
            result = { kind: 'word', ids: next.ids, fullCount: next.fullCount, invalidCount: next.invalidCount }
            return next.ids.some(Boolean) ? { customWords: next.words } : {}
          }
          const next = appendCustomCards(st.customCards, entries.map((values) => customCardInput(template, values, category)))
          result = { kind: 'card', ids: next.ids, fullCount: next.fullCount, invalidCount: next.invalidCount }
          return next.ids.some(Boolean) ? { customCards: next.cards } : {}
        })
        return result
      },

      saveCustomCategory: (input) => {
        let result = { id: null, status: 'invalid' }
        set((st) => {
          const next = upsertCustomCategory(st.customCategories, input)
          result = { id: next.id, status: next.status }
          return next.status === 'saved' ? { customCategories: next.categories } : {}
        })
        return result
      },

      moveCustomCategory: (id, direction) =>
        set((st) => ({ customCategories: moveCustomCategoryState(st.customCategories, id, direction) })),

      // カテゴリーを消すと、中のカード（英単語・ほかのテンプレート）も消える。単語帳・メモ・辞書履歴・記録からも外す。
      deleteCustomCategory: (id) => {
        const st = get()
        get().deleteCustomEntries({
          wordIds: st.customWords.filter((word) => word.category === id).map((word) => word.id),
          cardIds: st.customCards.filter((card) => card.category === id).map((card) => card.id),
        })
        set((current) => ({ customCategories: removeCustomCategory(current.customCategories, id) }))
      },

      /**
       * 作ったカテゴリーを、ほかの分類（教科か、ほかの作ったカテゴリー）へまとめる。中のカードをすべて移し先へ移して、
       * 元のカテゴリーを消す。カードの記録・単語帳はそのまま。戻り値 { status: 'merged' | 'invalid', movedCount, category }。
       */
      mergeCustomCategory: (id, targetCategory) => {
        let result = { status: 'invalid', movedCount: 0, category: null }
        set((st) => {
          if (!id || id === targetCategory) return {}
          if (!st.customCategories.some((category) => category.id === id)) return {}
          if (!findCustomCategory(st.customCategories, targetCategory)) return {}
          const moved = moveEntriesToCategory(
            { words: st.customWords, cards: st.customCards },
            {
              wordIds: st.customWords.filter((word) => word.category === id).map((word) => word.id),
              cardIds: st.customCards.filter((card) => card.category === id).map((card) => card.id),
              category: targetCategory,
            },
          )
          result = { status: 'merged', movedCount: moved.movedCount, category: targetCategory }
          return {
            customWords: moved.words,
            customCards: moved.cards,
            customCategories: removeCustomCategory(st.customCategories, id),
          }
        })
        return result
      },

      // 自作カード（英単語以外）の暗記カードとテスト。記録は customCardSrs、テストの問題ごとの結果は contentQuizResults。
      reviewCustomCard: (cardId, result) => {
        let receipt = null
        set((st) => {
          const recorded = recordReviewState(st, { field: 'customCardSrs', itemId: cardId, result, skill: 'custom_cards' })
          receipt = recorded.receipt
          return recorded.patch
        })
        return receipt
      },

      // JSON・CSVから読んだ英単語・カード・カテゴリーを、足す（同じ ID は書き換え）か、まるごと入れ替える。
      // replaces（{ from, to }）は、テンプレートを英単語とほかの間で変えた行：元のカードを消し、単語帳・メモを新しいカードへ付け替える。
      importCustomLibrary: (library, mode = 'merge', { replaces = [] } = {}) => {
        let result = { addedCount: 0, updatedCount: 0, skippedCount: 0, categoryCount: 0, replacedCount: 0 }
        set((st) => {
          const merged = mergeCustomLibrary(
            { words: st.customWords, cards: st.customCards, categories: st.customCategories },
            library,
            { mode, replaces: mode === 'replace' ? [] : replaces },
          )
          result = {
            addedCount: merged.addedCount,
            updatedCount: merged.updatedCount,
            skippedCount: merged.skippedCount,
            categoryCount: merged.categoryCount,
            replacedCount: 0,
          }
          const patch = {
            customWords: merged.library.words,
            customCards: merged.library.cards,
            customCategories: merged.library.categories,
          }
          if (mode === 'replace' || !replaces.length) return patch
          let notebook = st.learningNotebook
          let history = st.vocabHistory
          for (const { from, to } of replaces) {
            if (!st.customWords.some((word) => word.id === from) && !st.customCards.some((card) => card.id === from)) continue
            const fromWord = isCustomWordId(from)
            const toWord = isCustomWordId(to)
            notebook = replaceNotebookItemRef(
              notebook,
              notebookRef(fromWord ? 'vocab' : 'customCards', from),
              notebookRef(toWord ? 'vocab' : 'customCards', to),
            )
            if (fromWord) history = history.filter((wordId) => wordId !== from)
            result.replacedCount += 1
          }
          return { ...patch, learningNotebook: notebook, vocabHistory: history }
        })
        return result
      },

      toggleMyGrammar: (grammarId) =>
        set((st) => ({
          myGrammarList: st.myGrammarList.includes(grammarId)
            ? st.myGrammarList.filter((id) => id !== grammarId)
            : [...st.myGrammarList, grammarId],
        })),

      addManyToMyGrammar: (ids) =>
        set((st) => ({
          myGrammarList: [
            ...st.myGrammarList,
            ...ids.filter((id) => !st.myGrammarList.includes(id)),
          ],
        })),

      // 全教材共通のノート保存（しおり）。単語帳への出し入れとは別の操作。
      toggleNotebookItem: (domain, itemId) =>
        set((st) => {
          const ref = `${domain}:${itemId}`
          const saved = st.learningNotebook?.entries?.[ref]?.saved === true
          const next = {
            learningNotebook: setNotebookItemSaved(
              st.learningNotebook,
              domain,
              itemId,
              !saved,
            ),
          }
          if (domain === 'vocab' && !saved) {
            next.vocabHistory = prependVocabHistory(st.vocabHistory, [itemId])
          }
          return next
        }),

      updateNotebookItem: (domain, itemId, patch) =>
        set((st) => {
          const next = {
            learningNotebook: updateNotebookItemState(
              st.learningNotebook,
              domain,
              itemId,
              patch,
            ),
          }
          if (domain === 'vocab') {
            next.vocabHistory = prependVocabHistory(st.vocabHistory, [itemId])
          }
          return next
        }),

      updateLearningContentPlanItem: (contentId, itemId, action) =>
        set((st) => ({
          learningNotebook: {
            ...st.learningNotebook,
            contentPlan: updateLearningContentPlan(
              st.learningNotebook?.contentPlan,
              contentId,
              itemId,
              action,
            ),
          },
        })),

      createNotebookSet: (title, description = '') => {
        let setId = null
        set((st) => {
          const result = createNotebookSetState(st.learningNotebook, title, { description })
          setId = result.setId
          return { learningNotebook: result.notebook }
        })
        return setId
      },

      updateNotebookSet: (setId, patch) =>
        set((st) => ({
          learningNotebook: updateNotebookSetState(st.learningNotebook, setId, patch),
        })),

      deleteNotebookSet: (setId) =>
        set((st) => ({
          learningNotebook: deleteNotebookSetState(st.learningNotebook, setId),
        })),

      // 単語帳の並びで1冊を上（up）・下（down）へ動かす。
      moveNotebookSet: (setId, direction) =>
        set((st) => ({
          learningNotebook: moveNotebookSetState(st.learningNotebook, setId, direction),
        })),

      // 単語帳ボタンで入れる先（登録先）の冊を選ぶ。画面下部の「単語帳」と単語帳の設定から選ぶ。
      selectNotebookSet: (setId) =>
        set((st) => ({
          learningNotebook: selectNotebookSetState(st.learningNotebook, setId),
        })),

      // 単語帳ボタン：登録先の冊に refs（「教材:ID」の並び）を入れる。全部入っていれば外す。
      // 登録先がいっぱい（1,000項目）・単語帳がないときは何も変えない。結果を返し、画面下部で知らせる。
      toggleWordBookSlot: (refs) => {
        const status = wordBookSlotStatus(get().learningNotebook, refs)
        const action = wordBookSlotAction(status)
        const result = {
          action,
          bookId: status.book?.id ?? null,
          bookTitle: status.book?.title ?? '',
          requested: status.refs.length - status.present,
          added: 0,
          removed: 0,
        }
        if (action !== 'add' && action !== 'remove') return result
        get().setNotebookSetRefs(status.book.id, status.refs, action === 'add')
        const after = new Set(get().learningNotebook.sets.find((item) => item.id === status.book.id)?.refs ?? [])
        const now = status.refs.filter((ref) => after.has(ref)).length
        return action === 'add'
          ? { ...result, added: now - status.present }
          : { ...result, removed: status.present - now }
      },

      // 一覧を確認で選んだ項目を、登録先へまとめて入れる（外さない、2026-12-15）。
      // 入っていない項目が登録先の空きより多いときは1つも入れず、空き（room）を返して画面下部で知らせる。
      addToWordBookSlot: (refs) => {
        const status = wordBookSlotStatus(get().learningNotebook, refs)
        const action = wordBookAddAction(status)
        const result = {
          action,
          bookId: status.book?.id ?? null,
          bookTitle: status.book?.title ?? '',
          requested: status.refs.length - status.present,
          room: status.room,
          added: 0,
          removed: 0,
        }
        if (action !== 'add') return result
        get().setNotebookSetRefs(status.book.id, status.refs, true)
        const after = new Set(get().learningNotebook.sets.find((item) => item.id === status.book.id)?.refs ?? [])
        return { ...result, added: status.refs.filter((ref) => after.has(ref)).length - status.present }
      },

      // 一覧を確認で選んだ項目のうち、登録先に入っているものをまとめて外す（2026-12-15、requests/2026-12-15-word-book-remove.json）。
      // remove（外した）・absent（どれも入っていない）・noBook・none。学習の記録とメモは残す。
      removeFromWordBookSlot: (refs) => {
        const status = wordBookSlotStatus(get().learningNotebook, refs)
        const action = wordBookRemoveAction(status)
        const result = {
          action,
          bookId: status.book?.id ?? null,
          bookTitle: status.book?.title ?? '',
          requested: status.present,
          added: 0,
          removed: 0,
        }
        if (action !== 'remove') return result
        get().setNotebookSetRefs(status.book.id, status.refs, false)
        const after = new Set(get().learningNotebook.sets.find((item) => item.id === status.book.id)?.refs ?? [])
        return { ...result, removed: status.present - status.refs.filter((ref) => after.has(ref)).length }
      },

      // 単語帳へ1項目を入れる・外す。英単語を入れたときは辞書履歴にも残す（どの冊でも同じ）。
      setNotebookSetItem: (setId, domain, itemId, included) =>
        get().setNotebookSetRefs(setId, [`${domain}:${itemId}`], included),

      // まとめて入れる・外す（長文や写真の読み取りの全語など）。1冊1,000項目を超える分は入らない。
      setNotebookSetItems: (setId, domain, itemIds, included) =>
        get().setNotebookSetRefs(
          setId,
          (Array.isArray(itemIds) ? itemIds : []).map((itemId) => `${domain}:${itemId}`),
          included,
        ),

      // 教材をまたいでまとめて入れる・外す（短文解釈の重要語と文法など）。refs は「教材:ID」の並び。
      setNotebookSetRefs: (setId, refs, included) =>
        set((st) => {
          const learningNotebook = setNotebookSetRefsState(
            st.learningNotebook,
            setId,
            refs,
            included,
          )
          if (!included) return { learningNotebook }
          const before = new Set(st.learningNotebook.sets.find((item) => item.id === setId)?.refs ?? [])
          const added = (learningNotebook.sets.find((item) => item.id === setId)?.refs ?? [])
            .filter((ref) => !before.has(ref) && ref.startsWith('vocab:'))
            .map((ref) => ref.slice('vocab:'.length))
          return {
            learningNotebook,
            vocabHistory: added.length
              ? prependVocabHistory(st.vocabHistory, added)
              : st.vocabHistory,
          }
        }),

      moveNotebookSetItem: (setId, ref, direction) =>
        set((st) => ({
          learningNotebook: moveNotebookSetItemState(
            st.learningNotebook,
            setId,
            ref,
            direction,
          ),
        })),

      recordNotebookSetLaunch: (session) =>
        set((st) => ({
          learningNotebook: recordNotebookSetLaunchState(st.learningNotebook, session),
        })),

      // 完成作文は級別の再挑戦状況として保存する。全文は各課題の最新1本だけを保持。
      recordWritingCompletion: ({ exerciseId, text, mode, wordCount, grammarIds }) =>
        set((st) => {
          if (!exerciseId || !text) return {}
          const timestamp = Date.now()
          const day = localDayIndexAt(timestamp)
          const previous = st.writingProgress[exerciseId] ?? {
            completed: 0,
            bestWords: 0,
          }
          const writingSkill = st.skillStats.writing ?? {
            answered: 0,
            correct: 0,
            sessions: 0,
            lastDay: null,
          }
          return {
            writingProgress: {
              ...st.writingProgress,
              [exerciseId]: {
                completed: previous.completed + 1,
                lastText: text,
                lastMode: mode === 'free' ? 'free' : 'guide',
                lastDay: day,
                bestWords: Math.max(previous.bestWords ?? 0, Number(wordCount) || 0),
                grammarIds: Array.isArray(grammarIds) ? [...new Set(grammarIds)] : [],
              },
            },
            skillStats: {
              ...st.skillStats,
              writing: {
                answered: writingSkill.answered + 1,
                correct: writingSkill.correct + 1,
                sessions: writingSkill.sessions + 1,
                lastDay: day,
              },
            },
            stats: awardWriting(st.stats, timestamp),
            learningAnalytics: recordLearningEvent(
              st.learningAnalytics,
              { skill: 'writing', inputs: 1, scored: 0, correct: 0 },
              timestamp,
            ),
          }
        }),

      markReadingDone: (id) =>
        set((st) =>
          st.readingsDone.includes(id) ? {} : { readingsDone: [...st.readingsDone, id] },
        ),

      // 名作朗読は既存の読了リスト・同期経路を再利用し、初回読了だけを分析へ加算する。
      markLiteratureDone: (id, skill = 'reading', inputs = 1) =>
        set((st) => {
          if (!id || st.readingsDone.includes(id)) return {}
          return {
            readingsDone: [...st.readingsDone, id],
            learningAnalytics: recordLearningEvent(st.learningAnalytics, {
              skill,
              inputs: Math.max(1, Number(inputs) || 1),
              scored: 0,
              correct: 0,
            }),
          }
        }),

      // 文法の参考書を読み終えて「理解した」「まだまだ」を押した日を残す（同じ日に押し直したら置き換える）。
      recordGrammarReference: (pageId, result) =>
        set((st) => ({
          grammarReferenceLog: appendGrammarReferenceLog(st.grammarReferenceLog, pageId, result, today()),
        })),

      // 文法の実力診断：範囲を選んで始め直す・1問ごとの答えを残す（文法テストの画面から呼ぶ）。
      startGrammarDiagnostic: (scopeId) =>
        set((st) => ({ grammarDiagnostic: deferredData().startGrammarDiagnostic(st.grammarDiagnostic, scopeId, today()) })),
      recordGrammarDiagnosticAnswer: (itemId, ok) =>
        set((st) => ({ grammarDiagnostic: deferredData().recordGrammarDiagnosticAnswer(st.grammarDiagnostic, itemId, ok, today()) })),

      // 社会・理科の実力診断：新しい回を始める・1問ごとの答えを残す（演習の画面から呼ぶ）。
      startSubjectDiagnostic: (scopeId) =>
        set((st) => ({ subjectDiagnostics: deferredData().startSubjectDiagnostic(st.subjectDiagnostics, scopeId, today()) })),
      recordSubjectDiagnosticAnswer: (scopeId, unitId, questionId, ok) =>
        set((st) => ({ subjectDiagnostics: deferredData().recordSubjectDiagnosticAnswer(st.subjectDiagnostics, scopeId, unitId, questionId, ok) })),

      recordMathStory: (pageId, result) =>
        set((st) => ({
          mathStoryLog: appendMathStoryLog(st.mathStoryLog, pageId, result, today()),
        })),

      // 会話表現の滞在の記録を進める（決まりは lib/conversationStory.js）。
      setConversationStory: (update) =>
        set((st) => ({ conversationStory: { ...st.conversationStory, ...update(st.conversationStory) } })),

      // 会話表現の1問の結果。ぴったりの言い方を選べたときだけ「正解」として問題ごとの結果に残す。
      recordConversationAnswer: (turnId, answer) =>
        set((st) => ({
          contentQuizResults: recordContentQuizResultState(
            st.contentQuizResults,
            { domain: CONVERSATION_QUIZ_DOMAIN, itemId: turnId, correct: answer === 'best' ? 1 : 0, total: 1 },
          ),
        })),

      // 入試演習の1問の結果。自力で正解のときだけ「正解」として問題ごとの結果に残し、
      // ヒントで正解・不正解・わからないは解き直しに回す（出題の順は全教材共通の決まりで決まる）。
      recordMathExamAttempt: (problemId, result, seconds) =>
        set((st) => ({
          mathExamLog: appendMathExamLog(st.mathExamLog, problemId, { result, seconds, day: today() }),
          contentQuizResults: recordContentQuizResultState(
            st.contentQuizResults,
            { domain: MATH_EXAM_QUIZ_DOMAIN, itemId: problemId, correct: result === 'solved' ? 1 : 0, total: 1 },
          ),
        })),

      // 入試の計算の1問の結果。一手もまちがえずに最後まで選べたときだけ「正解」として問題ごとの結果に残し、
      // 選び直した・わからないは解き直しに回す。記録は入試演習と同じ mathExamLog に残す（id が mc- で始まる）。
      recordMathCalcAttempt: (problemId, result, seconds) =>
        set((st) => ({
          mathExamLog: appendMathExamLog(st.mathExamLog, problemId, { result, seconds, day: today() }),
          contentQuizResults: recordContentQuizResultState(
            st.contentQuizResults,
            { domain: MATH_CALC_QUIZ_DOMAIN, itemId: problemId, correct: result === 'solved' ? 1 : 0, total: 1 },
          ),
        })),

      // 社会・理科の演習の1問の結果。正解のときだけ「正解」として問題ごとの結果に残し、不正解・わからないは解き直しへ。
      recordSubjectPractice: (subject, questionId, result, seconds) => {
        const meta = deferredData().SUBJECTS[subject]
        if (!meta) return
        set((st) => ({
          [meta.practiceLogField]: appendSubjectPracticeLog(st[meta.practiceLogField], questionId, { result, seconds, day: today() }),
          contentQuizResults: recordContentQuizResultState(
            st.contentQuizResults,
            { domain: meta.practiceDomain, itemId: questionId, correct: result === 'correct' ? 1 : 0, total: 1 },
          ),
          learningAnalytics: recordLearningEvent(
            st.learningAnalytics,
            { skill: meta.practiceSkill, inputs: 1, scored: 1, correct: result === 'correct' ? 1 : 0 },
            Date.now(),
          ),
        }))
      },

      markMathDone: (id) =>
        set((st) =>
          st.mathDone.includes(id) ? {} : { mathDone: [...st.mathDone, id] },
        ),

      // スキル別（単語/文法/語法/長文/リスニング/ディクテーション）のテスト結果を累積する。
      recordSkillResult: (skill, correct, total, options = {}) =>
        set((st) => {
          if (!skill || !total) return {}
          const timestamp = Date.now()
          const day = localDayIndexAt(timestamp)
          const prev = st.skillStats[skill] ?? { answered: 0, correct: 0, sessions: 0, lastDay: null }
          return {
            skillStats: {
              ...st.skillStats,
              [skill]: {
                answered: prev.answered + total,
                correct: prev.correct + correct,
                sessions: prev.sessions + 1,
                lastDay: day,
              },
            },
            ...(options.trackLearning === false
              ? {}
              : {
                  learningAnalytics: recordLearningEvent(
                    st.learningAnalytics,
                    {
                      skill,
                      inputs: total,
                      scored: total,
                      correct,
                    },
                    timestamp,
                  ),
                }),
          }
        }),

      // SRSを使わない長文・名作・数学も、教材ごとの直近正誤を保存する。
      // 分野別累計とは分け、未回答の母数と直近結果を正確に表示する。
      recordContentQuizResult: (domain, itemId, correct, total) =>
        set((st) => ({
          contentQuizResults: recordContentQuizResultState(
            st.contentQuizResults,
            { domain, itemId, correct, total },
          ),
        })),

      // 開始時点で回数を進める。中断したテストも消費済みにすることで、
      // やり直した直後に同じ問題が再表示されないようにする。
      beginDiagnosticAttempt: () => {
        const st = get()
        const previousAttempt = Number.isInteger(st.diagnosticAttempt) && st.diagnosticAttempt >= 0
          ? st.diagnosticAttempt
          : 0
        const seed = Number.isInteger(st.diagnosticSeed)
          ? st.diagnosticSeed >>> 0
          : Math.floor(Math.random() * 0x100000000) >>> 0
        const attemptNumber = previousAttempt + 1
        set({ diagnosticAttempt: attemptNumber, diagnosticSeed: seed, diagnosticProgress: { attemptNumber, seed, answers: {} } })
        return { attemptNumber, seed }
      },

      // 学習診断の1問ごとの答えを残す。中断しても、画面を離れても、続きから解ける。
      recordDiagnosticAnswer: (questionId, answer) =>
        set((st) => (st.diagnosticProgress
          ? { diagnosticProgress: { ...st.diagnosticProgress, answers: { ...st.diagnosticProgress.answers, [questionId]: answer } } }
          : {})),

      // 学習診断を保存し、同時に学習マップの分野別成績へ反映する。
      // 初めて現在地を決める場合だけ、診断した英検級を適応バトルの初期位置にも使う。
      recordDiagnosticResult: (result) =>
        set((st) => {
          if (!result?.id || !Array.isArray(result.skillResults)) return {}
          const history = Array.isArray(st.diagnosticHistory) ? st.diagnosticHistory : []
          if (history.some((item) => item.id === result.id)) return {}

          const timestamp = Date.now()
          const day = localDayIndexAt(timestamp)
          const skillStats = { ...st.skillStats }
          const learningEvents = []
          for (const item of result.skillResults) {
            if (!item?.id || !Number.isFinite(item.correct) || !Number.isFinite(item.total) || item.total <= 0) {
              continue
            }
            const prev = skillStats[item.id] ?? {
              answered: 0,
              correct: 0,
              sessions: 0,
              lastDay: null,
            }
            skillStats[item.id] = {
              answered: prev.answered + item.total,
              correct: prev.correct + item.correct,
              sessions: prev.sessions + 1,
              lastDay: day,
            }
            learningEvents.push({
              skill: item.id,
              inputs: item.total,
              scored: item.total,
              correct: item.correct,
            })
          }

          return {
            diagnosticHistory: [result, ...history].slice(0, 5),
            diagnosticProgress: null,
            skillStats,
            learningAnalytics: recordLearningEvents(
              st.learningAnalytics,
              learningEvents,
              timestamp,
            ),
            engPos: st.engPos == null && Number.isFinite(result.position)
              ? clampPos(result.position)
              : st.engPos,
          }
        }),

      // ── 適応バトル（学習マップ）：ポジション＝立ち位置、敵LV＝出題級 ──
      // 明示的にポジションを設定（初回配置や復元時）。
      setEngPos: (pos) => set({ engPos: clampPos(pos) }),

      // ── 文法の系統：級をまたぐ単元ごとに現在地を持つ ──
      // セッションの正答率で現在地を上下させ、次に開いたときの級へ反映する。
      // 系統や級が不正なときは何も変えない（保存が壊れて学習が止まるのを防ぐ）。
      advanceGrammarStrand: (strandId, accuracy) =>
        set((st) => {
          const { getGrammarStrand, nextStrandPosition, resolveStrandPosition } = deferredData()
          const strand = getGrammarStrand(strandId)
          if (!strand || !Number.isFinite(accuracy)) return {}
          const current = resolveStrandPosition(strand, st.srs, st.grammarStrandPos?.[strandId])
          const next = nextStrandPosition(strand, current, accuracy)
          return {
            grammarStrandPos: { ...st.grammarStrandPos, [strandId]: next },
          }
        }),

      // 学習者が段を選び直したときに現在地を合わせる。
      setGrammarStrandPos: (strandId, pos) =>
        set((st) => {
          const { clampStrandPos, getGrammarStrand, grammarStrandLevels } = deferredData()
          const strand = getGrammarStrand(strandId)
          if (!strand || !Number.isFinite(pos)) return {}
          const stageCount = grammarStrandLevels(strand).length
          return {
            grammarStrandPos: {
              ...st.grammarStrandPos,
              [strandId]: clampStrandPos(pos, stageCount),
            },
          }
        }),
      setBattleRelicLevel: (level) =>
        set({
          battleRelicLevel:
            Number.isSafeInteger(level) && level >= 1 && level <= 99
              ? level
              : null,
        }),
      addBattleStars: (amount) =>
        set((st) => ({
          battleStars: normalizeBattleStars(
            normalizeBattleStars(st.battleStars) + normalizeBattleStars(amount),
          ),
        })),
      setBattleThemeId: (themeId) =>
        set((st) => {
          const theme = battleThemeById(themeId, st.battleStars)
          return theme.id === themeId ? { battleThemeId: themeId } : {}
        }),
      setBattleStudentId: (studentId) =>
        set((st) => {
          const nextStudentId = normalizeBattleStudentId(studentId)
          return isBattleStudentUnlocked(st.unlockedBattleStudentIds, nextStudentId)
            ? { battleStudentId: nextStudentId }
            : {}
        }),
      raiseBattleTrait: (studentId, traitId) =>
        set((st) => ({
          battleTraitInvestments: raiseBattleTrait({
            battleStars: st.battleStars,
            investments: st.battleTraitInvestments,
            studentId,
            traitId,
          }),
        })),
      resetBattleStudentTraits: (studentId) =>
        set((st) => ({
          battleTraitInvestments: resetBattleStudentTraits({
            battleStars: st.battleStars,
            investments: st.battleTraitInvestments,
            studentId,
          }),
        })),
      advanceBattleStory: () =>
        set((st) => ({
          battleStoryStep: normalizeBattleStoryStep(st.battleStoryStep + 1),
        })),
      skipAfterSchoolRoute: ({ step } = {}) => {
        const currentStep = normalizeBattleStoryStep(get().battleStoryStep)
        // 任意の日常を見送った場合も、完了時と同じく物語だけを一話進める。
        // 表示時のstepを照合し、連打や古い画面からの二重進行を防ぐ。
        if (!Number.isSafeInteger(step) || step < 0) return false
        if (normalizeBattleStoryStep(step) !== currentStep) return false
        set({ battleStoryStep: normalizeBattleStoryStep(currentStep + 1) })
        return true
      },
      completeAfterSchoolRoute: ({ step, branchId, choiceId } = {}) => {
        const st = get()
        const currentStep = normalizeBattleStoryStep(st.battleStoryStep)
        // 表示時のstepと保存中のstepが一致するときだけ、絆と物語を一括確定する。
        // 戻る・再読込・連打でも同じ放課後報酬を二重受取できない。
        if (normalizeBattleStoryStep(step) !== currentStep) return null
        const bonds = normalizeAfterSchoolBonds(st.afterSchoolBonds)
        const reward = resolveAfterSchoolReward({ bonds, branchId, choiceId })
        if (!reward) return null
        const unlockedStudentIds = normalizeUnlockedBattleStudentIds(
          st.unlockedBattleStudentIds,
        )
        const companionUnlocked = !unlockedStudentIds.includes(reward.studentId)
        const nextUnlockedStudentIds = normalizeUnlockedBattleStudentIds([
          ...unlockedStudentIds,
          reward.studentId,
        ])
        const granted = {
          ...reward,
          companionUnlocked,
          unlockedCompanion: companionUnlocked ? reward.studentId : null,
        }
        set({
          afterSchoolBonds: {
            ...bonds,
            [reward.studentId]: reward.nextBondEntry,
          },
          unlockedBattleStudentIds: nextUnlockedStudentIds,
          storyKeyVisualAlbum: recordAfterSchoolEventMemory(
            st.storyKeyVisualAlbum,
            { branchId, storyStep: currentStep },
          ),
          battleStoryStep: normalizeBattleStoryStep(currentStep + 1),
        })
        return granted
      },
      recordTeacherKeyVisual: ({ teacherId, studentId, themeId } = {}) =>
        set((st) => ({
          storyKeyVisualAlbum: recordTeacherVictoryMemory(
            st.storyKeyVisualAlbum,
            { teacherId, studentId, themeId },
          ),
        })),
      markBattleStorySeen: (day) =>
        set({ battleStoryLastDay: normalizeBattleStoryLastDay(day) }),
      // バトルの正答率(0-1)で生徒のポジションを上下させる。
      // fromPos / maxPos を渡すと、指定された解放範囲内だけを移動する。
      recordBattle: (accuracy, fromPos = null, maxPos = null) =>
        set((st) => {
          const start = Number.isFinite(fromPos) ? fromPos : st.engPos ?? 0
          const battle = battleProgression(
            { position: start },
            accuracy,
            Number.isFinite(maxPos) ? maxPos : undefined,
          )
          return {
            engPos: battle.to,
          }
        }),

      // 龍脈修復は通常の正誤・SRS・XPとは別の表示用進捗として記録する。
      // sessionId を保持し、結果画面の再表示や連打による二重加算を防ぐ。
      recordDragonVeinSession: ({ sessionId, source, correct, answered } = {}) => {
        if (!sessionId || !source) return false
        const st = get()
        const recent = Array.isArray(st.dragonVeinProgress?.recentSessionIds)
          ? st.dragonVeinProgress.recentSessionIds
          : []
        if (recent.includes(sessionId)) return false
        const next = recordDragonVeinResult(st.dragonVeinProgress, source, {
          correct,
          answered,
        })
        set({
          dragonVeinProgress: {
            ...next,
            recentSessionIds: [sessionId, ...recent].slice(0, 40),
          },
        })
        return true
      },

      // 単元セッション終了時に理解度（最高正答率）を更新する。
      setMathMastery: (unitId, pct) =>
        set((st) => {
          const timestamp = Date.now()
          const normalizedPct = Math.max(0, Math.min(100, Number(pct) || 0))
          return {
            mathMastery: {
              ...st.mathMastery,
              [unitId]: Math.max(st.mathMastery[unitId] ?? 0, Math.round(normalizedPct)),
            },
            learningAnalytics: recordLearningEvent(
              st.learningAnalytics,
              {
                skill: 'math',
                inputs: 1,
                scored: 1,
                correct: normalizedPct / 100,
              },
              timestamp,
            ),
          }
        }),

      // 「答えを開いたまま見せる」と「スペルを隠す」は同時に成り立たないので、片方をONにしたらもう片方を外す。
      // 学習画面の上や下の切り替えは、いま開いている教材の値を変える。
      // どの教材にも属さない画面では全体の値を変える。
      setSetting: (key, value) =>
        set((st) => {
          const scope = settingsScopeFor(st)
          return {
            settings: applySettingChange(st.settings, key, value, { scopes: scope ? [scope] : null }),
          }
        }),
      // メニューの教材の設定（scopes に教材）と、全体の設定（scopes が null）から変える。
      // 全体の設定はすべての教材を同じ値にそろえる。
      setContentSetting: (scopes, key, value) =>
        set((st) => ({
          settings: applySettingChange(st.settings, key, value, { scopes, clearOverrides: !scopes }),
        })),

      // ── ポータルのタイル並べ替え／表示オンオフ ──
      // タイルを上下に動かす（dir: -1=上, +1=下）。並びは表示・非表示まとめて1列で管理。
      moveContent: (id, dir) =>
        set((st) => {
          const order = normalizeOrder(st.portalOrder)
          const i = order.indexOf(id)
          const j = i + dir
          if (i < 0 || j < 0 || j >= order.length) return {}
          const next = [...order]
          ;[next[i], next[j]] = [next[j], next[i]]
          return { portalOrder: next }
        }),
      // タイルの表示／非表示を切り替える。
      togglePortalHidden: (id) =>
        set((st) => ({
          portalHidden: st.portalHidden.includes(id)
            ? st.portalHidden.filter((x) => x !== id)
            : [...st.portalHidden, id],
        })),
      // 並び順・表示を初期状態に戻す。
      resetPortal: () => set({ portalOrder: [...DEFAULT_CONTENT_ORDER], portalHidden: [] }),

      // 学習状況だけを初期化する。音声・カード設定と、スタディアプリ ホームの
      // 並び／表示は端末の使い方なので保持する。
      resetProgress: (groupIds = ALL_PROGRESS_RESET_GROUP_IDS) =>
        set((state) => resetProgressState(state, groupIds)),

      // ── 進捗コード ──
      exportCode: () => encodeProgress(get()),
      importCode: (code) => {
        const payload = decodeProgress(code) // 失敗時は例外
        set(progressStateFromPayload(payload))
        return payload
      },
    }),
    {
      name: 'eigo-quest',
      version: 11,
      // 保存先は IndexedDB（開けない端末は localStorage）。書き込みの失敗で例外を出さない（lib/appStorage.js）。
      // localStorage のころは、容量を超えると記録の書き込みが例外を投げ、暗記カードが次へ進まなくなった（2026-10-07）。
      storage: createAppStorage(),
      migrate: migratePersistedState,
      merge: mergePersistedState,
      // ナビゲーション系は保存しない。
      partialize: selectProgressState,
    },
  ),
)

// 自作単語（英単語のカード）は辞書と同じ ID 引き当て（getWord）で、ほかの自作カードはカードの引き当て（getCustomCard）で扱う。
// 保存の読み戻し・追加・削除のたびに引き当て表を作り直し、画面ごとの受け渡しを不要にする。
const syncCustomWordRegistry = (words) => registerCustomWords(customStudyWords(words))
syncCustomWordRegistry(useStore.getState().customWords)
registerCustomCards(useStore.getState().customCards, useStore.getState().customCategories)
useStore.subscribe((state, previous) => {
  if (state.customWords !== previous?.customWords) syncCustomWordRegistry(state.customWords)
  if (state.customCards !== previous?.customCards || state.customCategories !== previous?.customCategories) {
    registerCustomCards(state.customCards, state.customCategories)
  }
})

// 一覧を確認の見え方を端末に保存する（学習の記録とは別の名前）。params が変わるたびに書き、次に開いたときに補う。
if (typeof window !== 'undefined') loadCatalogMemory()
useStore.subscribe((state, previous) => {
  if (state.params !== previous?.params || state.screen !== previous?.screen) {
    flushCatalogScroll()
    rememberScreenCatalog(state.screen, state.params)
  }
})

// ── 画面から使う派生セレクタ（フックではない純関数） ──
export const isDue = (entry, day = today()) => !entry || entry.due <= day
export const todayIndex = today
export { INTERVALS, MAX_BOX }

/** いま開いている教材の設定（教材ごとの値があればそれ、無ければ全体の値）。 */
export function useContentSettings() {
  return useStore(useShallow((state) => effectiveSettings(state.settings, settingsScopeFor(state))))
}

/** 出題を組む関数の中など、描画の外で、いま開いている教材の設定を読む。 */
export function currentContentSettings() {
  const state = useStore.getState()
  return effectiveSettings(state.settings, settingsScopeFor(state))
}

/**
 * 画面の params に置く状態。一覧の表示・絞り込み・開いている項目のように、別の画面へ移って
 * 戻ったときも同じ見え方で始めたいものに使う（履歴は params ごと積むので、戻ると離れたときの値になる）。
 * read は params の値を画面で使う形へ直す関数（無い値・崩れた値は既定値にする）。
 */
export function useScreenParam(key, read) {
  const value = read(useStore((state) => state.params?.[key]))
  const setValue = (next) => {
    const { params, replaceParams } = useStore.getState()
    replaceParams({ ...params, [key]: typeof next === 'function' ? next(read(params?.[key])) : next })
  }
  return [value, setValue]
}

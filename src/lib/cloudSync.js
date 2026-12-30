// ── クラウド同期（Realtime Database 版）─────────────────────────────────
// 学習state（useStore の永続スライス）を Realtime Database の students/{uid} に
// 保存し、ログイン時はそこから復元する。「どの端末でも続きから」が成立する。
//
// データ構造（先生用ダッシュボードもここを読む）：
//   /students/{uid} = { email, updatedAt, srs, learningNotebook, readingsDone, stats, settings }
import { normalizeDiagnosticProgress } from './diagnosticRun.js'
import { ref, get, set, serverTimestamp } from 'firebase/database'
import { db } from './firebase.js'
import {
  normalizeHidden,
  normalizeOrder,
  normalizeSettings,
  useStore,
} from '../store/useStore.js'
import { buildPayload } from './progressCode.js'
import {
  battleThemeById,
  normalizeBattleStars,
} from './battleThemes.js'
import {
  normalizeLegacyStats,
  normalizeLegacyXp,
} from './legacyProgress.js'
import { normalizeBattleStudentId } from './battleCast.js'
import { normalizeBattleTraitInvestments } from './battleTraits.js'
import {
  normalizeBattleStoryLastDay,
  normalizeBattleStoryStep,
} from './afterSchoolStory.js'
import {
  LEGACY_UNLOCKED_BATTLE_STUDENT_IDS,
  normalizeAfterSchoolBonds,
  normalizeUnlockedBattleStudentIds,
} from './afterSchoolBonds.js'
import {
  normalizeStoryKeyVisualAlbum,
  storyKeyVisualAlbumFromLegacyBonds,
} from './storyAlbum.js'
import { normalizeVocabHistory } from './vocabHistory.js'
import { normalizeDragonVeinProgress } from './dragonVein.js'
import { foldLegacyMyWords, foldLegacySavedLists } from './learningNotebook.js'
import { normalizeCustomLibrary } from './customLibrary.js'
import { normalizeLearningAnalytics } from './learningAnalytics.js'
import { normalizeContentQuizResults } from './contentProgress.js'
import { normalizeGrammarReferenceLog } from './grammarReferenceLog.js'
import { normalizeMathStoryLog } from './mathStoryLog.js'
import { normalizeMathExamLog } from './mathExamLog.js'
import { normalizeSubjectPracticeLog } from './subjectPractice.js'
// 文法の実力診断のそろえ方は文法のデータを使うので、入口を軽くするため後から読む（lib/deferredData.js）。
import { deferredData, loadDeferredData } from './deferredData.js'

const node = (uid) => ref(db, `students/${uid}`)

// クラウドから復元する永続項目を一括で組み立てる。
// ネットワークなしの回帰テストでも、全項目が戻る契約を検査できるようにする。
export function progressStateFromCloud(data = {}, current = useStore.getState()) {
  // 古いクラウド保存に自作カードの項目が無い場合、端末で作ったカード・カテゴリーを消さない。
  const customLibrary = normalizeCustomLibrary({
    words: data.customWords ?? current.customWords,
    cards: data.customCards ?? current.customCards,
    categories: data.customCategories ?? current.customCategories,
  })
  const battleStars = normalizeBattleStars(data.battleStars)
  const stats = normalizeLegacyStats({ ...current.stats, ...(data.stats ?? {}) })
  const battleStudentId = normalizeBattleStudentId(data.battleStudentId)
  const afterSchoolBonds = normalizeAfterSchoolBonds(data.afterSchoolBonds)
  const unlockedBattleStudentIds = normalizeUnlockedBattleStudentIds(
    Array.isArray(data.unlockedBattleStudentIds)
      ? [...data.unlockedBattleStudentIds, battleStudentId]
      : LEGACY_UNLOCKED_BATTLE_STUDENT_IDS,
    { legacyFallback: !Array.isArray(data.unlockedBattleStudentIds) },
  )
  return {
    srs: data.srs ?? {},
    // 古いクラウド保存にこの項目が無い場合、端末で残したスペルのテストの記録を消さない。
    spellingSrs: data.spellingSrs ?? current.spellingSrs ?? {},
    etymologySrs: data.etymologySrs ?? {},
    kotenSrs: data.kotenSrs ?? {},
    kotenGrammarSrs: data.kotenGrammarSrs ?? {},
    kotenCultureSrs: data.kotenCultureSrs ?? {},
    kotenInterpretationSrs: data.kotenInterpretationSrs ?? {},
    kanbunVocabSrs: data.kanbunVocabSrs ?? {},
    kanbunGrammarSrs: data.kanbunGrammarSrs ?? {},
    kanbunCultureSrs: data.kanbunCultureSrs ?? {},
    kanbunKundokuSrs: data.kanbunKundokuSrs ?? {},
    kanbunReadingSrs: data.kanbunReadingSrs ?? {},
    // 古いクラウド保存にこの項目が無い場合、端末で残した社会・理科の暗記の記録を消さない。
    socialTermSrs: data.socialTermSrs ?? current.socialTermSrs ?? {},
    scienceTermSrs: data.scienceTermSrs ?? current.scienceTermSrs ?? {},
    // 古いクラウド保存にこの項目が無い場合、端末で残した国語の語彙の記録を消さない。
    kokugoVocabSrs: data.kokugoVocabSrs ?? current.kokugoVocabSrs ?? {},
    // 古いクラウド保存にこの項目が無い場合、端末で残した自作カードの記録を消さない。
    customCardSrs: data.customCardSrs ?? current.customCardSrs ?? {},
    customWords: customLibrary.words,
    customCards: customLibrary.cards,
    customCategories: customLibrary.categories,
    vocabHistory: normalizeVocabHistory(data.vocabHistory ?? current.vocabHistory),
    myGrammarList: data.myGrammarList ?? [],
    // 古いクラウド保存にこの項目が無い場合、端末側で作ったノートを消さない。
    // 以前の保存の「マイ単語」（myList）と古典・漢文の登録リストは、単語帳へ移して読み込む。
    learningNotebook: foldLegacySavedLists(
      foldLegacyMyWords(
        data.learningNotebook ?? current.learningNotebook,
        data.myList,
      ),
      data,
    ),
    writingProgress: data.writingProgress ?? {},
    readingsDone: data.readingsDone ?? [],
    // 古いクラウド保存にこの項目が無い場合、端末で残した参考書の記録を消さない。
    grammarReferenceLog: normalizeGrammarReferenceLog(data.grammarReferenceLog ?? current.grammarReferenceLog),
    mathDone: data.mathDone ?? [],
    mathMastery: data.mathMastery ?? {},
    // 古いクラウド保存にこの項目が無い場合、端末で残した数学の歴史の記録を消さない。
    mathStoryLog: normalizeMathStoryLog(data.mathStoryLog ?? current.mathStoryLog),
    // 古いクラウド保存にこの項目が無い場合、端末で残した入試演習の記録を消さない。
    mathExamLog: normalizeMathExamLog(data.mathExamLog ?? current.mathExamLog),
    contentQuizResults: normalizeContentQuizResults(data.contentQuizResults),
    // 古いクラウド保存にこの項目が無い場合、端末で残した社会・理科の演習の記録を消さない。
    socialPracticeLog: normalizeSubjectPracticeLog(data.socialPracticeLog ?? current.socialPracticeLog),
    sciencePracticeLog: normalizeSubjectPracticeLog(data.sciencePracticeLog ?? current.sciencePracticeLog),
    skillStats: data.skillStats ?? {},
    learningAnalytics: normalizeLearningAnalytics(
      data.learningAnalytics ?? current.learningAnalytics,
    ),
    diagnosticHistory: data.diagnosticHistory ?? [],
    diagnosticAttempt: Number.isSafeInteger(data.diagnosticAttempt) && data.diagnosticAttempt >= 0
      ? data.diagnosticAttempt
      : 0,
    diagnosticSeed: Number.isInteger(data.diagnosticSeed)
      && data.diagnosticSeed >= 0
      && data.diagnosticSeed <= 0xffffffff
      ? data.diagnosticSeed
      : null,
    // 古いクラウド保存にこの項目が無い場合、端末で解いている途中の学習診断を消さない。
    diagnosticProgress: normalizeDiagnosticProgress(data.diagnosticProgress === undefined ? current.diagnosticProgress : data.diagnosticProgress),
    engPos: data.engPos ?? null,
    grammarStrandPos: data.grammarStrandPos ?? {},
    grammarDiagnostic: deferredData().normalizeGrammarDiagnostic(data.grammarDiagnostic),
    // 古いクラウド保存にこの項目が無い場合、端末で残した社会・理科の実力診断の記録を消さない。
    subjectDiagnostics: deferredData().normalizeSubjectDiagnostics(data.subjectDiagnostics ?? current.subjectDiagnostics),
    battleRelicLevel:
      Number.isSafeInteger(data.battleRelicLevel)
      && data.battleRelicLevel >= 1
      && data.battleRelicLevel <= 99
        ? data.battleRelicLevel
        : null,
    battleStars,
    battleXpSpent: normalizeLegacyXp(data.battleXpSpent),
    battleThemeId: battleThemeById(data.battleThemeId, battleStars).id,
    battleStudentId,
    battleTraitInvestments: normalizeBattleTraitInvestments(
      data.battleTraitInvestments,
      battleStars,
    ),
    battleStoryStep: normalizeBattleStoryStep(data.battleStoryStep),
    battleStoryLastDay: normalizeBattleStoryLastDay(data.battleStoryLastDay),
    afterSchoolBonds,
    unlockedBattleStudentIds,
    storyKeyVisualAlbum: data.storyKeyVisualAlbum
      ? normalizeStoryKeyVisualAlbum(data.storyKeyVisualAlbum)
      : storyKeyVisualAlbumFromLegacyBonds(afterSchoolBonds),
    dragonVeinProgress: normalizeDragonVeinProgress(data.dragonVeinProgress),
    portalOrder: normalizeOrder(data.portalOrder ?? current.portalOrder),
    portalHidden: normalizeHidden(data.portalHidden ?? current.portalHidden),
    stats,
    settings: normalizeSettings({ ...current.settings, ...(data.settings ?? {}) }),
  }
}

// ログイン直後：クラウドに保存済みなら読み込んで上書き、無ければ今の状態で新規作成。
export async function pullOrInit(uid, email) {
  const snap = await get(node(uid))
  if (snap.exists()) {
    const d = snap.val() || {}
    await loadDeferredData()
    const cur = useStore.getState()
    useStore.setState(progressStateFromCloud(d, cur))
  } else {
    // 初回ログイン：今ローカルにある進捗をそのままクラウドへ。
    await push(uid, email)
  }
}

// 現在の学習stateをクラウドへ書き込む（ノードを丸ごと上書き）。
export async function push(uid, email) {
  const slice = buildPayload(useStore.getState())
  await set(node(uid), { email: email ?? null, updatedAt: serverTimestamp(), ...slice })
}

// リセットだけは遅延自動保存を待たない。直後に再読み込みされても古いクラウド
// 履歴が端末へ戻らないよう、ログイン中は選択反映後の全状態をその場で書き込む。
// writeCloud は回帰テストで通信なしに順序を検証するための差し替え口。
export async function resetProgressEverywhere(user, groupIds, writeCloud = push) {
  // 旧テスト・内部呼出しの `(user, writeCloud)` 形式も保つ。
  if (typeof groupIds === 'function') {
    writeCloud = groupIds
    groupIds = undefined
  }
  useStore.getState().resetProgress(groupIds)
  if (!user?.uid) return { scope: 'device' }
  await writeCloud(user.uid, user.email)
  return { scope: 'device-and-cloud' }
}

// useStore の変更を購読し、デバウンスしてクラウドへ自動保存する。
// 返り値を呼ぶと購読解除（ログアウト時に使う）。
export function startAutoSave(uid, email, delay = 1500) {
  let timer = null
  const unsub = useStore.subscribe(() => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      push(uid, email).catch((e) => console.warn('cloud save failed', e))
    }, delay)
  })
  return () => {
    if (timer) clearTimeout(timer)
    unsub()
  }
}

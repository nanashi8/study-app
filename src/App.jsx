import { lazy, Suspense, useEffect, useState } from 'react'
import { pendingOcrNavigation } from './lib/ocrPageBridge.js'
import { useStore } from './store/useStore.js'
import { useAuth } from './store/useAuth.js'
import { pullOrInit, startAutoSave } from './lib/cloudSync.js'
import { AppShell } from './components/AppShell.jsx'
import { PortalScreen } from './screens/Portal.jsx'
import { learnerDestination } from './lib/learnerVisibility.js'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import { importWithRetry } from './lib/appRecovery.js'
import { loadDeferredData } from './lib/deferredData.js'

// ポータル初期表示で全語彙・数式・QR読取などを一括取得しないよう、各画面を遅延読込する。
// named export の画面を React.lazy が要求する default export へ変換する小さなアダプタ。
// 画面チャンクの取得は1回だけ再試行する（通信の一瞬の失敗で真っ白にしない）。
const lazyScreen = (loader, name) =>
  lazy(() => importWithRetry(loader).then((module) => ({ default: module[name] })))

// 記録の保存が後から読む処理（文法の系統・実力診断・社会理科の記録・一覧の確認・進捗コード。lib/deferredData.js）を
// 呼ぶ画面は、それを読み終えてから開く。ほかの画面とポータルは待たない（2026-12-17、起動を軽くするため）。
// どの画面がここに入るかは tests/startup-bundle.test.mjs が import をたどって確かめる。
const deferredScreen = (loader, name) =>
  lazy(() => Promise.all([importWithRetry(loader), loadDeferredData()]).then(([module]) => ({ default: module[name] })))

// メニュー（設定シート）は全体の進み具合のために辞書を使うので、開いたときに読む。
const SpeechSettingsSheet = lazyScreen(() => import('./components/SpeechSettings.jsx'), 'SpeechSettingsSheet')

function SpeechSettingsSlot() {
  const open = useStore((state) => state.speechSettingsOpen)
  if (!open) return null
  return (
    <Suspense fallback={null}>
      <SpeechSettingsSheet />
    </Suspense>
  )
}

const HomeScreen = lazyScreen(() => import('./screens/Home.jsx'), 'HomeScreen')
const VocabLevelsScreen = lazyScreen(() => import('./screens/VocabLevels.jsx'), 'VocabLevelsScreen')
const VocabGroupsScreen = lazyScreen(() => import('./screens/VocabGroups.jsx'), 'VocabGroupsScreen')
const VocabDecksScreen = lazyScreen(() => import('./screens/VocabDecks.jsx'), 'VocabDecksScreen')
const VocabStudyScreen = lazyScreen(() => import('./screens/VocabStudy.jsx'), 'VocabStudyScreen')
const VocabQuizScreen = lazyScreen(() => import('./screens/VocabQuiz.jsx'), 'VocabQuizScreen')
const SessionResultScreen = deferredScreen(() => import('./screens/SessionResult.jsx'), 'SessionResultScreen')
const WordDetailScreen = lazyScreen(() => import('./screens/WordDetail.jsx'), 'WordDetailScreen')
const RootDetailScreen = lazyScreen(() => import('./screens/RootDetail.jsx'), 'RootDetailScreen')
const OriginWordsScreen = lazyScreen(() => import('./screens/OriginWords.jsx'), 'OriginWordsScreen')
const EtymologyPackScreen = lazyScreen(
  () => import('./screens/EtymologyPack.jsx'),
  'EtymologyPackScreen',
)
const EtymologyStudyScreen = lazyScreen(
  () => import('./screens/EtymologyStudy.jsx'),
  'EtymologyStudyScreen',
)
const EtymologyQuizScreen = lazyScreen(
  () => import('./screens/EtymologyQuiz.jsx'),
  'EtymologyQuizScreen',
)
const RootsScreen = lazyScreen(() => import('./screens/Roots.jsx'), 'RootsScreen')
const MyListScreen = lazyScreen(() => import('./screens/MyList.jsx'), 'MyListScreen')
const CustomWordsScreen = lazyScreen(() => import('./screens/CustomWords.jsx'), 'CustomWordsScreen')
const CustomCardStudyScreen = lazyScreen(() => import('./screens/CustomCardStudy.jsx'), 'CustomCardStudyScreen')
const CustomCardQuizScreen = lazyScreen(() => import('./screens/CustomCardQuiz.jsx'), 'CustomCardQuizScreen')
const MyLearningScreen = deferredScreen(
  () => import('./screens/MyLearning.jsx'),
  'MyLearningScreen',
)
const VocabCameraScreen = lazyScreen(() => import('./screens/VocabCamera.jsx'), 'VocabCameraScreen')
const ProgressScreen = deferredScreen(() => import('./screens/Progress.jsx'), 'ProgressScreen')
const SettingsScreen = lazyScreen(() => import('./screens/Settings.jsx'), 'SettingsScreen')
const ReadingListScreen = lazyScreen(() => import('./screens/ReadingList.jsx'), 'ReadingListScreen')
const ReadingRulesScreen = lazyScreen(() => import('./screens/ReadingRules.jsx'), 'ReadingRulesScreen')
const BasicReadingScreen = lazyScreen(() => import('./screens/BasicReading.jsx'), 'BasicReadingScreen')
const BasicReadingPrepScreen = lazyScreen(() => import('./screens/BasicReadingLesson.jsx'), 'BasicReadingPrepScreen')
const BasicReadingLessonScreen = lazyScreen(() => import('./screens/BasicReadingLesson.jsx'), 'BasicReadingLessonScreen')
const KokugoHomeScreen = lazyScreen(() => import('./screens/KokugoHome.jsx'), 'KokugoHomeScreen')
const KokugoDictionaryScreen = lazyScreen(() => import('./screens/KokugoDictionary.jsx'), 'KokugoDictionaryScreen')
const KokugoVocabHomeScreen = lazyScreen(() => import('./screens/KokugoVocabHome.jsx'), 'KokugoVocabHomeScreen')
const KokugoVocabScreen = lazyScreen(() => import('./screens/KokugoVocab.jsx'), 'KokugoVocabScreen')
const KokugoVocabStudyScreen = lazyScreen(() => import('./screens/KokugoVocabStudy.jsx'), 'KokugoVocabStudyScreen')
const KokugoVocabQuizScreen = lazyScreen(() => import('./screens/KokugoVocabQuiz.jsx'), 'KokugoVocabQuizScreen')
const GendaiHomeScreen = lazyScreen(() => import('./screens/GendaiHome.jsx'), 'GendaiHomeScreen')
const GendaiRulesScreen = lazyScreen(() => import('./screens/GendaiRules.jsx'), 'GendaiRulesScreen')
const GendaiLessonScreen = lazyScreen(() => import('./screens/GendaiLesson.jsx'), 'GendaiLessonScreen')
const GendaiKeyPointsScreen = lazyScreen(() => import('./screens/GendaiKeyPoints.jsx'), 'GendaiKeyPointsScreen')
const ReadingPrepScreen = lazyScreen(() => import('./screens/Reader.jsx'), 'ReadingPrepScreen')
const ReadingKeyPointsScreen = lazyScreen(() => import('./screens/ReadingKeyPoints.jsx'), 'ReadingKeyPointsScreen')
const ReaderScreen = lazyScreen(() => import('./screens/Reader.jsx'), 'ReaderScreen')
const ReadingSummaryScreen = lazyScreen(() => import('./screens/ReadingSummary.jsx'), 'ReadingSummaryScreen')
const LiteratureLibraryScreen = lazyScreen(
  () => import('./screens/LiteratureLibrary.jsx'),
  'LiteratureLibraryScreen',
)
const LiteratureReaderScreen = lazyScreen(
  () => import('./screens/LiteratureReader.jsx'),
  'LiteratureReaderScreen',
)
const PhrasesScreen = lazyScreen(() => import('./screens/Phrases.jsx'), 'PhrasesScreen')
const PhraseStudyScreen = lazyScreen(() => import('./screens/PhraseStudy.jsx'), 'PhraseStudyScreen')
const PhraseQuizScreen = lazyScreen(() => import('./screens/PhraseQuiz.jsx'), 'PhraseQuizScreen')
const ListeningScreen = lazyScreen(() => import('./screens/Listening.jsx'), 'ListeningScreen')
const ListeningQuizScreen = lazyScreen(() => import('./screens/ListeningQuiz.jsx'), 'ListeningQuizScreen')
const DictationScreen = lazyScreen(() => import('./screens/Dictation.jsx'), 'DictationScreen')
const DictationPlayScreen = lazyScreen(() => import('./screens/DictationPlay.jsx'), 'DictationPlayScreen')
const VocabSearchScreen = lazyScreen(() => import('./screens/VocabSearch.jsx'), 'VocabSearchScreen')
const WaeiDictionaryScreen = lazyScreen(() => import('./screens/WaeiDictionary.jsx'), 'WaeiDictionaryScreen')
const WordRequestsScreen = lazyScreen(() => import('./screens/WordRequests.jsx'), 'WordRequestsScreen')
const MathMapScreen = lazyScreen(() => import('./screens/MathMap.jsx'), 'MathMapScreen')
const MathUnitsScreen = lazyScreen(() => import('./screens/MathUnits.jsx'), 'MathUnitsScreen')
const MathIntroScreen = lazyScreen(() => import('./screens/MathIntro.jsx'), 'MathIntroScreen')
const MathSolveScreen = lazyScreen(() => import('./screens/MathSolve.jsx'), 'MathSolveScreen')
const MathHistoryScreen = lazyScreen(() => import('./screens/MathHistory.jsx'), 'MathHistoryScreen')
const MathStoryScreen = lazyScreen(() => import('./screens/MathStory.jsx'), 'MathStoryScreen')
const MathExamScreen = lazyScreen(() => import('./screens/MathExam.jsx'), 'MathExamScreen')
const MathExamUnitScreen = lazyScreen(() => import('./screens/MathExamUnit.jsx'), 'MathExamUnitScreen')
const MathExamSolveScreen = lazyScreen(() => import('./screens/MathExamSolve.jsx'), 'MathExamSolveScreen')
const MathCalcScreen = lazyScreen(() => import('./screens/MathCalc.jsx'), 'MathCalcScreen')
const MathCalcSolveScreen = lazyScreen(() => import('./screens/MathCalcSolve.jsx'), 'MathCalcSolveScreen')
const GrammarScreen = deferredScreen(() => import('./screens/Grammar.jsx'), 'GrammarScreen')
const GrammarQuizScreen = deferredScreen(() => import('./screens/GrammarQuiz.jsx'), 'GrammarQuizScreen')
const GrammarDiagnosticScreen = deferredScreen(() => import('./screens/GrammarDiagnostic.jsx'), 'GrammarDiagnosticScreen')
const GrammarReferenceScreen = lazyScreen(() => import('./screens/GrammarReference.jsx'), 'GrammarReferenceScreen')
const InflectionStudyScreen = lazyScreen(() => import('./screens/InflectionStudy.jsx'), 'InflectionStudyScreen')
const GrammarStrandReferenceScreen = lazyScreen(
  () => import('./screens/GrammarStrandReference.jsx'),
  'GrammarStrandReferenceScreen',
)
const ConversationScreen = lazyScreen(() => import('./screens/Conversation.jsx'), 'ConversationScreen')
const ConversationPlayScreen = lazyScreen(() => import('./screens/ConversationPlay.jsx'), 'ConversationPlayScreen')
const ConversationExpressionsScreen = lazyScreen(() => import('./screens/ConversationExpressions.jsx'), 'ConversationExpressionsScreen')
const WritingScreen = lazyScreen(() => import('./screens/Writing.jsx'), 'WritingScreen')
const WritingPlayScreen = lazyScreen(() => import('./screens/WritingPlay.jsx'), 'WritingPlayScreen')
const WritingExamScreen = lazyScreen(() => import('./screens/WritingExam.jsx'), 'WritingExamScreen')
const MyGrammarScreen = lazyScreen(() => import('./screens/MyGrammar.jsx'), 'MyGrammarScreen')
const WritingGrammarReviewScreen = lazyScreen(
  () => import('./screens/WritingGrammarReview.jsx'),
  'WritingGrammarReviewScreen',
)
const DiagnosticScreen = lazyScreen(() => import('./screens/Diagnostic.jsx'), 'DiagnosticScreen')
const KotenListScreen = lazyScreen(() => import('./screens/KotenList.jsx'), 'KotenListScreen')
const KotenStudyScreen = lazyScreen(() => import('./screens/KotenStudy.jsx'), 'KotenStudyScreen')
const KotenQuizScreen = lazyScreen(() => import('./screens/KotenQuiz.jsx'), 'KotenQuizScreen')
const KotenWordDetailScreen = lazyScreen(() => import('./screens/KotenWordDetail.jsx'), 'KotenWordDetailScreen')
const KotenInterpretationListScreen = lazyScreen(
  () => import('./screens/KotenInterpretationList.jsx'),
  'KotenInterpretationListScreen',
)
const KotenInterpretationPrepScreen = lazyScreen(
  () => import('./screens/KotenInterpretationPrep.jsx'),
  'KotenInterpretationPrepScreen',
)
const KotenInterpretationQuizScreen = lazyScreen(
  () => import('./screens/KotenInterpretationQuiz.jsx'),
  'KotenInterpretationQuizScreen',
)
const KotenGrammarScreen = lazyScreen(() => import('./screens/KotenGrammar.jsx'), 'KotenGrammarScreen')
const KotenGrammarStudyScreen = lazyScreen(
  () => import('./screens/KotenGrammarStudy.jsx'),
  'KotenGrammarStudyScreen',
)
const KotenGrammarQuizScreen = lazyScreen(
  () => import('./screens/KotenGrammarQuiz.jsx'),
  'KotenGrammarQuizScreen',
)
const KotenCultureScreen = lazyScreen(() => import('./screens/KotenCulture.jsx'), 'KotenCultureScreen')
const KotenCultureStudyScreen = lazyScreen(
  () => import('./screens/KotenCultureStudy.jsx'),
  'KotenCultureStudyScreen',
)
const KotenCultureQuizScreen = lazyScreen(
  () => import('./screens/KotenCultureQuiz.jsx'),
  'KotenCultureQuizScreen',
)
const KanbunHomeScreen = lazyScreen(() => import('./screens/KanbunHome.jsx'), 'KanbunHomeScreen')
const KanbunCatalogScreen = lazyScreen(() => import('./screens/KanbunCatalog.jsx'), 'KanbunCatalogScreen')
const KanbunStudyScreen = lazyScreen(() => import('./screens/KanbunStudy.jsx'), 'KanbunStudyScreen')
const KanbunQuizScreen = lazyScreen(() => import('./screens/KanbunQuiz.jsx'), 'KanbunQuizScreen')
const KanbunKundokuScreen = lazyScreen(() => import('./screens/KanbunKundoku.jsx'), 'KanbunKundokuScreen')
const SocialHomeScreen = lazyScreen(() => import('./screens/SubjectHome.jsx'), 'SocialHomeScreen')
const ScienceHomeScreen = lazyScreen(() => import('./screens/SubjectHome.jsx'), 'ScienceHomeScreen')
const SocialUnitScreen = lazyScreen(() => import('./screens/SubjectUnit.jsx'), 'SocialUnitScreen')
const ScienceUnitScreen = lazyScreen(() => import('./screens/SubjectUnit.jsx'), 'ScienceUnitScreen')
const SocialStudyScreen = deferredScreen(() => import('./screens/SubjectStudy.jsx'), 'SocialStudyScreen')
const ScienceStudyScreen = deferredScreen(() => import('./screens/SubjectStudy.jsx'), 'ScienceStudyScreen')
const SocialQuizScreen = deferredScreen(() => import('./screens/SubjectQuiz.jsx'), 'SocialQuizScreen')
const ScienceQuizScreen = deferredScreen(() => import('./screens/SubjectQuiz.jsx'), 'ScienceQuizScreen')
const SocialPracticeScreen = deferredScreen(() => import('./screens/SubjectPractice.jsx'), 'SocialPracticeScreen')
const SciencePracticeScreen = deferredScreen(() => import('./screens/SubjectPractice.jsx'), 'SciencePracticeScreen')
const SocialDiagnosticScreen = deferredScreen(() => import('./screens/SubjectDiagnostic.jsx'), 'SocialDiagnosticScreen')
const ScienceDiagnosticScreen = deferredScreen(() => import('./screens/SubjectDiagnostic.jsx'), 'ScienceDiagnosticScreen')
const KanbunReadingScreen = lazyScreen(() => import('./screens/KanbunReading.jsx'), 'KanbunReadingScreen')
const KanbunReadingQuizScreen = lazyScreen(() => import('./screens/KanbunReadingQuiz.jsx'), 'KanbunReadingQuizScreen')
const KanbunKundokuQuizScreen = lazyScreen(
  () => import('./screens/KanbunKundokuQuiz.jsx'),
  'KanbunKundokuQuizScreen',
)

// 国語アプリのホーム・一覧・準備の画面。左へ続く縦書きの欄に丸ごと包んで描く（requests/2026-12-29-kokugo-all-vertical.json）。
// 国語アプリの残り（暗記・テスト・本文・単語の詳細）は、操作を右の列へ、ボタンを下の段へ出すので、画面の中で縦書きにする。
const VerticalScreen = lazyScreen(() => import('./components/VerticalPage.jsx'), 'VerticalScreen')
const VERTICAL_PAGES = new Set([
  'kokugoHome', 'kokugoDictionary', 'kokugoVocabHome', 'kokugoVocab', 'gendaiHome', 'gendaiRules', 'gendaiKeyPoints',
  'kotenList', 'kotenInterpretationList', 'kotenInterpretationPrep', 'kotenGrammar', 'kotenCulture',
  'kanbunHome', 'kanbunCatalog', 'kanbunKundoku', 'kanbunReading',
])

const SCREENS = {
  portal: PortalScreen,
  home: HomeScreen,
  vocabLevels: VocabLevelsScreen,
  vocabGroups: VocabGroupsScreen,
  vocabDecks: VocabDecksScreen,
  vocabStudy: VocabStudyScreen,
  vocabQuiz: VocabQuizScreen,
  sessionResult: SessionResultScreen,
  wordDetail: WordDetailScreen,
  rootDetail: RootDetailScreen,
  originWords: OriginWordsScreen,
  etymologyPack: EtymologyPackScreen,
  roots: RootsScreen,
  etymologyStudy: EtymologyStudyScreen,
  etymologyQuiz: EtymologyQuizScreen,
  myLearning: MyLearningScreen,
  myList: MyListScreen,
  customWords: CustomWordsScreen,
  customCardStudy: CustomCardStudyScreen,
  customCardQuiz: CustomCardQuizScreen,
  vocabCamera: VocabCameraScreen,
  progress: ProgressScreen,
  settings: SettingsScreen,
  readingList: ReadingListScreen,
  readingRules: ReadingRulesScreen,
  basicReading: BasicReadingScreen,
  basicReadingPrep: BasicReadingPrepScreen,
  basicReadingLesson: BasicReadingLessonScreen,
  readingPrep: ReadingPrepScreen,
  readingKeyPoints: ReadingKeyPointsScreen,
  reader: ReaderScreen,
  readingSummary: ReadingSummaryScreen,
  kokugoHome: KokugoHomeScreen,
  kokugoDictionary: KokugoDictionaryScreen,
  kokugoVocabHome: KokugoVocabHomeScreen,
  kokugoVocab: KokugoVocabScreen,
  kokugoVocabStudy: KokugoVocabStudyScreen,
  kokugoVocabQuiz: KokugoVocabQuizScreen,
  gendaiHome: GendaiHomeScreen,
  gendaiRules: GendaiRulesScreen,
  gendaiLesson: GendaiLessonScreen,
  gendaiKeyPoints: GendaiKeyPointsScreen,
  literatureLibrary: LiteratureLibraryScreen,
  literatureReader: LiteratureReaderScreen,
  phrases: PhrasesScreen,
  phraseStudy: PhraseStudyScreen,
  phraseQuiz: PhraseQuizScreen,
  listening: ListeningScreen,
  listeningQuiz: ListeningQuizScreen,
  dictation: DictationScreen,
  dictationPlay: DictationPlayScreen,
  vocabSearch: VocabSearchScreen,
  waeiDictionary: WaeiDictionaryScreen,
  wordRequests: WordRequestsScreen,
  mathMap: MathMapScreen,
  mathUnits: MathUnitsScreen,
  mathIntro: MathIntroScreen,
  mathSolve: MathSolveScreen,
  mathHistory: MathHistoryScreen,
  mathStory: MathStoryScreen,
  mathExam: MathExamScreen,
  mathExamUnit: MathExamUnitScreen,
  mathExamSolve: MathExamSolveScreen,
  mathCalc: MathCalcScreen,
  mathCalcSolve: MathCalcSolveScreen,
  grammar: GrammarScreen,
  grammarQuiz: GrammarQuizScreen,
  grammarDiagnostic: GrammarDiagnosticScreen,
  grammarReference: GrammarReferenceScreen,
  inflectionStudy: InflectionStudyScreen,
  grammarStrandReference: GrammarStrandReferenceScreen,
  conversation: ConversationScreen,
  conversationPlay: ConversationPlayScreen,
  conversationExpressions: ConversationExpressionsScreen,
  writing: WritingScreen,
  writingPlay: WritingPlayScreen,
  writingExam: WritingExamScreen,
  myGrammar: MyGrammarScreen,
  writingGrammarReview: WritingGrammarReviewScreen,
  diagnostic: DiagnosticScreen,
  kotenList: KotenListScreen,
  kotenStudy: KotenStudyScreen,
  kotenQuiz: KotenQuizScreen,
  kotenWordDetail: KotenWordDetailScreen,
  kotenInterpretationList: KotenInterpretationListScreen,
  kotenInterpretationPrep: KotenInterpretationPrepScreen,
  kotenInterpretationQuiz: KotenInterpretationQuizScreen,
  kotenGrammar: KotenGrammarScreen,
  kotenGrammarStudy: KotenGrammarStudyScreen,
  kotenGrammarQuiz: KotenGrammarQuizScreen,
  kotenCulture: KotenCultureScreen,
  kotenCultureStudy: KotenCultureStudyScreen,
  kotenCultureQuiz: KotenCultureQuizScreen,
  kanbunHome: KanbunHomeScreen,
  kanbunCatalog: KanbunCatalogScreen,
  kanbunStudy: KanbunStudyScreen,
  kanbunQuiz: KanbunQuizScreen,
  kanbunKundoku: KanbunKundokuScreen,
  kanbunKundokuQuiz: KanbunKundokuQuizScreen,
  kanbunReading: KanbunReadingScreen,
  kanbunReadingQuiz: KanbunReadingQuizScreen,
  socialHome: SocialHomeScreen,
  socialUnit: SocialUnitScreen,
  socialStudy: SocialStudyScreen,
  socialQuiz: SocialQuizScreen,
  socialPractice: SocialPracticeScreen,
  socialDiagnostic: SocialDiagnosticScreen,
  scienceHome: ScienceHomeScreen,
  scienceUnit: ScienceUnitScreen,
  scienceStudy: ScienceStudyScreen,
  scienceQuiz: ScienceQuizScreen,
  sciencePractice: SciencePracticeScreen,
  scienceDiagnostic: ScienceDiagnosticScreen,
}

// 全公開画面はAppShell上部の戻る・メニュー入口を共有する。

// 学習アプリ本体。
function MainApp() {
  const screen = useStore((s) => s.screen)
  const params = useStore((s) => s.params)
  const commitInterruptedSession = useStore((s) => s.commitInterruptedSession)
  // 途中でやめたテストも、画面が変わったところで答えた分を学習記録へ残す。
  useEffect(() => {
    commitInterruptedSession()
  }, [screen, commitInterruptedSession])
  const destination = learnerDestination(screen, params)
  const Screen = SCREENS[destination.screen] ?? HomeScreen
  return (
    <>
      <AppShell>
        {/* 画面ごとに境界を張り、1画面の失敗でアプリ全体が消えないようにする。 */}
        <ErrorBoundary
          resetKey={destination.screen}
          onHome={() => useStore.getState().goPortal()}
        >
          <Suspense fallback={<ScreenLoader />}>
            {VERTICAL_PAGES.has(destination.screen)
              ? <VerticalScreen key={destination.screen}><Screen /></VerticalScreen>
              : <Screen />}
          </Suspense>
        </ErrorBoundary>
      </AppShell>
      <SpeechSettingsSlot />
    </>
  )
}

function ScreenLoader() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 text-ink/50" data-screen-loading>
      <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
      <p className="text-xs font-bold">画面を読み込み中…</p>
    </div>
  )
}

// 中央寄せのシンプルなスプラッシュ（読み込み中表示）。
function Splash({ label }) {
  return (
    <AppShell showGlobalMenu={false}>
      <div className="flex min-h-full flex-col items-center justify-center gap-3 text-ink/50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
        <p className="text-sm font-bold">{label}</p>
      </div>
    </AppShell>
  )
}

// 認証ゲート：未ログインはゲストとして本体へ、ログイン済みはクラウド復元→本体。
// ログインの入口は紛らわしいので画面に出さない。すでにログインしている端末だけ、
// 見えないまま今までどおりクラウドへ保存・復元を続ける（記録を失わせない）。
export default function App() {
  const status = useAuth((s) => s.status)
  const user = useAuth((s) => s.user)
  const init = useAuth((s) => s.init)
  const [synced, setSynced] = useState(false)

  // 起動時にログイン状態の購読を開始。
  useEffect(() => init(), [init])

  // QRのURL（#code=...）で開かれたら、進捗コード読込画面（記録）へ誘導する。
  // 実際の読込確認は ProgressScreen 側で行う。
  useEffect(() => {
    if (/[#&]code=EQ1-/.test(location.hash)) {
      useStore.getState().navigate('progress')
    }
  }, [])

  // 写真の読み取り専用のページ（ocr.html）から戻ったら、読み取りを始めた画面を開き直す。結果はその画面が受け取る。
  useEffect(() => {
    pendingOcrNavigation().then((navigation) => {
      if (navigation) useStore.setState(navigation)
    })
  }, [])

  // ログインしたら：クラウドから進捗を復元 → 以後は自動保存。
  useEffect(() => {
    if (status !== 'in' || !user) return
    let stop = () => {}
    let alive = true
    setSynced(false)
    // クラウド読み込みが遅い/失敗しても画面を固めないよう、最大8秒で先へ進む。
    const timeout = new Promise((res) => setTimeout(res, 8000))
    Promise.race([
      pullOrInit(user.uid, user.email).catch((e) => console.warn('cloud pull failed', e)),
      timeout,
    ]).then(() => {
      if (!alive) return
      stop = startAutoSave(user.uid, user.email)
      setSynced(true)
    })
    return () => {
      alive = false
      stop()
    }
  }, [status, user])

  // 認証の初期判定中だけ待つ。それ以外はログインの有無に関わらずアプリに入れる
  // （未ログイン＝ゲスト。進捗はローカルに保存され、QR/コードで持ち運べる）。
  if (status === 'loading') return <Splash label="読み込み中…" />
  // ログイン直後のクラウド復元中だけスプラッシュ。
  if (status === 'in' && !synced) return <Splash label="進捗を読み込み中…" />
  return <MainApp />
}

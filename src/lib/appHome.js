// ── 画面がどのアプリに属するか ────────────────────────────────────────
// 上部バーの「◯◯アプリへ」と、履歴が無いときの戻り先に使う。
// 履歴を持たずに開いた画面（メニューから直接など）でも、必ず自分のアプリの
// ホームへ帰れるようにするための対応表。
// parent … そのアプリを中に置く上のアプリ（古文・漢文・現代文は国語アプリの中）。
//          ホームにいるとき、上部バーと履歴のない戻り先は、入口ではなく上のアプリのホームへ向かう。
export const APP_HOMES = [
  {
    id: 'kokugo',
    screen: 'kokugoHome',
    label: '国語アプリ',
    screens: ['kokugoHome', 'kokugoDictionary'],
  },
  {
    id: 'gendai',
    screen: 'gendaiHome',
    label: '現代文',
    parent: 'kokugo',
    screens: ['gendaiHome', 'gendaiRules', 'gendaiLesson', 'gendaiKeyPoints'],
  },
  {
    id: 'koten',
    screen: 'kotenList',
    label: '古文',
    parent: 'kokugo',
    screens: [
      'kotenList', 'kotenStudy', 'kotenQuiz', 'kotenWordDetail',
      'kotenInterpretationList', 'kotenInterpretationPrep', 'kotenInterpretationQuiz',
      'kotenGrammar', 'kotenGrammarStudy', 'kotenGrammarQuiz',
      'kotenCulture', 'kotenCultureStudy', 'kotenCultureQuiz',
    ],
  },
  {
    id: 'kanbun',
    screen: 'kanbunHome',
    label: '漢文',
    parent: 'kokugo',
    screens: [
      'kanbunHome', 'kanbunCatalog', 'kanbunStudy', 'kanbunQuiz',
      'kanbunKundoku', 'kanbunKundokuQuiz', 'kanbunReading', 'kanbunReadingQuiz',
    ],
  },
  {
    id: 'kokugoVocab',
    screen: 'kokugoVocabHome',
    label: '国語の語彙',
    parent: 'kokugo',
    screens: ['kokugoVocabHome', 'kokugoVocab', 'kokugoVocabStudy', 'kokugoVocabQuiz'],
  },
  {
    id: 'math',
    screen: 'mathMap',
    label: '数学アプリ',
    screens: [
      'mathMap', 'mathUnits', 'mathIntro', 'mathSolve', 'mathHistory', 'mathStory',
      'mathExam', 'mathExamUnit', 'mathExamSolve', 'mathCalc', 'mathCalcSolve',
    ],
  },
  {
    id: 'social',
    screen: 'socialHome',
    label: '社会アプリ',
    screens: ['socialHome', 'socialUnit', 'socialStudy', 'socialQuiz', 'socialPractice', 'socialDiagnostic'],
  },
  {
    id: 'science',
    screen: 'scienceHome',
    label: '理科アプリ',
    screens: ['scienceHome', 'scienceUnit', 'scienceStudy', 'scienceQuiz', 'sciencePractice', 'scienceDiagnostic'],
  },
  {
    id: 'literature',
    screen: 'literatureLibrary',
    label: '名作に親しむ',
    screens: ['literatureLibrary', 'literatureReader'],
  },
  {
    id: 'english',
    screen: 'home',
    label: '英語アプリ',
    screens: [
      'home', 'vocabLevels', 'vocabGroups', 'vocabDecks', 'vocabStudy', 'vocabQuiz',
      'sessionResult', 'wordDetail', 'rootDetail', 'originWords', 'etymologyPack', 'roots',
      'etymologyStudy', 'etymologyQuiz', 'myList',
      'vocabCamera', 'readingList', 'readingRules', 'basicReading', 'basicReadingPrep', 'basicReadingLesson',
      'readingPrep', 'readingKeyPoints', 'reader', 'readingSummary', 'phrases', 'phraseStudy', 'phraseQuiz',
      'listening', 'listeningQuiz', 'dictation', 'dictationPlay', 'vocabSearch', 'waeiDictionary',
      'wordRequests', 'grammar', 'grammarQuiz', 'grammarDiagnostic', 'grammarReference', 'grammarStrandReference', 'inflectionStudy',
      'conversation', 'conversationPlay', 'conversationExpressions', 'writing', 'writingPlay', 'writingExam',
      'myGrammar', 'writingGrammarReview', 'diagnostic',
    ],
  },
]

export const PORTAL_HOME = Object.freeze({ id: 'portal', screen: 'portal', label: 'スタディアプリ' })

// 自作カードの画面（一覧・登録・暗記・テスト）は、どの教科のアプリからも開く。
// 教科のアプリから開いたとき（params.subject）はそのアプリに属し、メニューから開いたときは入口のスタディアプリに属する。
export const CUSTOM_CARD_SCREENS = Object.freeze(['customWords', 'customCardStudy', 'customCardQuiz'])

const HOME_BY_SCREEN = new Map()
for (const home of APP_HOMES) {
  for (const screen of home.screens) HOME_BY_SCREEN.set(screen, home)
}
const HOME_BY_ID = new Map(APP_HOMES.map((home) => [home.id, home]))

/**
 * その画面が属するアプリのホーム。どのアプリにも属さない共通画面
 * （設定・記録・マイ学習）は、入口のスタディアプリを返す。
 * 自作カードの画面は、開いたときの教科（params.subject）のアプリ。
 */
export function appHomeForScreen(screen, params = null) {
  const home = CUSTOM_CARD_SCREENS.includes(screen)
    ? HOME_BY_ID.get(params?.subject)
    : HOME_BY_SCREEN.get(screen)
  if (!home) return PORTAL_HOME
  return { id: home.id, screen: home.screen, label: home.label }
}

/**
 * アプリのホームにいるとき、上部バーで戻る先。上のアプリ（parent）があればそのホーム、なければ入口のスタディアプリ。
 * ホームでない画面では null。
 */
export function upperHomeForScreen(screen) {
  if (screen === 'portal') return null
  const home = HOME_BY_SCREEN.get(screen)
  if (!home || home.screen !== screen) return null
  const parent = HOME_BY_ID.get(home.parent)
  return parent ? { id: parent.id, screen: parent.screen, label: parent.label } : PORTAL_HOME
}

/** その画面自身が、アプリのホームかどうか。 */
export function isAppHomeScreen(screen) {
  return screen === 'portal' || APP_HOMES.some((home) => home.screen === screen)
}

/**
 * 履歴が無いときの戻り先。
 * アプリの中にいるならそのアプリのホームへ、ホームにいるなら入口へ戻す。
 */
export function fallbackDestination(screen, params = null) {
  if (screen === 'portal') return null
  const home = appHomeForScreen(screen, params)
  return home.screen === screen ? (upperHomeForScreen(screen) ?? PORTAL_HOME).screen : home.screen
}

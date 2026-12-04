// ── 画面がどのアプリに属するか ────────────────────────────────────────
// 上部バーの「◯◯アプリへ」と、履歴が無いときの戻り先に使う。
// 履歴を持たずに開いた画面（メニューから直接など）でも、必ず自分のアプリの
// ホームへ帰れるようにするための対応表。
export const APP_HOMES = [
  {
    id: 'koten',
    screen: 'kotenList',
    label: '古典アプリ',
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
    label: '漢文アプリ',
    screens: [
      'kanbunHome', 'kanbunCatalog', 'kanbunStudy', 'kanbunQuiz',
      'kanbunKundoku', 'kanbunKundokuQuiz',
    ],
  },
  {
    id: 'gendai',
    screen: 'gendaiHome',
    label: '現代文アプリ',
    screens: ['gendaiHome', 'gendaiRules', 'gendaiLesson'],
  },
  {
    id: 'math',
    screen: 'mathMap',
    label: '数学アプリ',
    screens: [
      'mathMap', 'mathUnits', 'mathIntro', 'mathSolve', 'mathHistory', 'mathStory',
      'mathExam', 'mathExamUnit', 'mathExamSolve',
    ],
  },
  {
    id: 'social',
    screen: 'socialHome',
    label: '社会アプリ',
    screens: ['socialHome', 'socialUnit', 'socialStudy', 'socialQuiz', 'socialPractice'],
  },
  {
    id: 'science',
    screen: 'scienceHome',
    label: '理科アプリ',
    screens: ['scienceHome', 'scienceUnit', 'scienceStudy', 'scienceQuiz', 'sciencePractice'],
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
      'sessionResult', 'wordDetail', 'rootDetail', 'etymologyPack', 'roots',
      'etymologyStudy', 'etymologyQuiz', 'myList',
      'vocabCamera', 'readingList', 'readingRules', 'basicReading', 'basicReadingPrep', 'basicReadingLesson',
      'readingPrep', 'sceneBundles', 'reader', 'readingSummary', 'phrases', 'phraseStudy', 'phraseQuiz',
      'listening', 'listeningQuiz', 'dictation', 'dictationPlay', 'vocabSearch',
      'wordRequests', 'grammar', 'grammarQuiz', 'grammarDiagnostic', 'grammarReference', 'grammarStrandReference', 'inflectionStudy', 'writing', 'writingPlay', 'writingExam',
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
  return home.screen === screen ? PORTAL_HOME.screen : home.screen
}

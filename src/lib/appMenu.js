const screenItem = (screen, label, description) => Object.freeze({
  kind: 'screen',
  screen,
  label,
  description,
})

const actionItem = (action, label, description, tone = 'default') => Object.freeze({
  kind: 'action',
  action,
  label,
  description,
  tone,
})

const section = (id, label, items) => Object.freeze({
  id,
  label,
  items: Object.freeze(items),
})

// 教材の設定に並べる見出しと順番。値は教材ごとに持つ（src/lib/contentSettings.js）。
export const CONTENT_SETTING_GROUPS = Object.freeze([
  Object.freeze({
    id: 'study',
    label: '暗記・テスト',
    settings: Object.freeze([
      'revealAnswers',
      'hideSpelling',
      'sessionSize',
      'autoAdvanceCorrect',
      'vocabMix',
      'wordSentenceInsert',
      'confirmRounds',
      'confirmAdvance',
      'dailyGoal',
    ]),
  }),
  Object.freeze({
    id: 'speech',
    label: '音声・発音',
    settings: Object.freeze([
      'ttsRate',
      'ttsVoiceURI',
      'ttsJapaneseVoiceURI',
      'autoSpeak',
      'speechRange',
      'showPhonetic',
    ]),
  }),
])

const SETTING_ORDER = CONTENT_SETTING_GROUPS.flatMap((group) => group.settings)

// 教材から開く暗記・テスト・読み上げの画面が、それぞれ読んでいる設定。
// 出題バランス（画面下部の「出題」）は、暗記・テストの全29画面で使う（STUDY_MIX）。
const ENGLISH_SPEECH = ['ttsRate', 'ttsVoiceURI']
const STUDY_MIX = ['vocabMix']
// 英単語・熟語・構文の暗記カードは、読み上げる範囲に合わせて意味と例文の意味を日本語の声で読む。
const CARD_SPEECH = ['autoSpeak', 'speechRange', 'ttsJapaneseVoiceURI', ...ENGLISH_SPEECH]
// 英単語の暗記・意味・スペルは、10問ごとに10語の文章の問題を差し込むかを選ぶ（画面下部の「出題」にも置く）。
// 英単語・熟語・構文の暗記は、「確認」でスペルを並べる回数（2026-12-19）と回と回の間の移り方（2026-12-20）を選ぶ（画面下部の「確認」にも置く）。
const WORD_STUDY = ['revealAnswers', 'hideSpelling', 'sessionSize', 'dailyGoal', 'showPhonetic', 'wordSentenceInsert', 'confirmRounds', 'confirmAdvance', ...CARD_SPEECH]
const WORD_TEST = ['sessionSize', 'autoAdvanceCorrect', 'wordSentenceInsert', ...ENGLISH_SPEECH]
const PHRASE_STUDY = ['revealAnswers', 'hideSpelling', 'sessionSize', 'dailyGoal', 'confirmRounds', 'confirmAdvance', ...CARD_SPEECH]
const PHRASE_TEST = ['sessionSize', 'autoAdvanceCorrect', ...ENGLISH_SPEECH]
// 語源・古典・漢文のカードの暗記と、正誤をすぐ示すテスト。
const CARD_STUDY = ['revealAnswers', 'sessionSize', 'dailyGoal']
const QUESTION_TEST = ['sessionSize', 'autoAdvanceCorrect']
const READ_ALOUD = [...ENGLISH_SPEECH, 'ttsJapaneseVoiceURI']

const settingsOf = (...lists) => Object.freeze(
  SETTING_ORDER.filter((id) => lists.some((list) => list.includes(id))),
)

const ENGLISH_CONTENT_SETTINGS = Object.freeze({
  vocabLevels: settingsOf(WORD_STUDY, WORD_TEST, STUDY_MIX),
  // 辞書から開く熟語・構文の暗記は選んだ1件だけなので、問題数も出題バランスも効かない。
  vocabSearch: settingsOf(['revealAnswers', 'hideSpelling'], CARD_SPEECH),
  // 会話表現：問題の数と順は場面が決めるので、使うのは英文の読み上げだけ。
  conversation: settingsOf(ENGLISH_SPEECH),
  writing: settingsOf(['sessionSize'], ENGLISH_SPEECH, STUDY_MIX),
  roots: settingsOf(CARD_STUDY, QUESTION_TEST, WORD_STUDY, WORD_TEST, STUDY_MIX),
  readingList: settingsOf(READ_ALOUD, WORD_STUDY, WORD_TEST, PHRASE_STUDY, PHRASE_TEST, STUDY_MIX),
  // 基礎長文：本文の読み上げと、本文に出る単語・熟語の暗記・テスト。
  basicReading: settingsOf(READ_ALOUD, WORD_STUDY, WORD_TEST, PHRASE_STUDY, PHRASE_TEST, STUDY_MIX),
  phrases: settingsOf(PHRASE_STUDY, PHRASE_TEST, STUDY_MIX),
  grammar: settingsOf(QUESTION_TEST, ENGLISH_SPEECH, STUDY_MIX),
  listening: settingsOf(QUESTION_TEST, ENGLISH_SPEECH, STUDY_MIX),
  diagnostic: settingsOf(ENGLISH_SPEECH),
  dictation: settingsOf(QUESTION_TEST, ['autoSpeak'], ENGLISH_SPEECH, STUDY_MIX),
})

// 英語アプリの行がまとめて設定を変える、英語の教材の行。
export const ENGLISH_CONTENT_SCREENS = Object.freeze(Object.keys(ENGLISH_CONTENT_SETTINGS))

// 教材の行。押すとその教材の設定を開き、設定のいちばん上から教材そのものへ進む。
const contentItem = (screen, label, description, settings) => Object.freeze({
  ...screenItem(screen, label, description),
  settings,
})

const englishItem = (screen, label, description) =>
  contentItem(screen, label, description, ENGLISH_CONTENT_SETTINGS[screen])

// メニューの情報設計を一か所に集約する。
// 見出しは整理のためだけに使い、全項目を同じ画面から直接選べるようにする。
// 画面IDは保存済み履歴・戻る履歴との互換性のため変更しない。
export const APP_MENU_SECTIONS = Object.freeze([
  // 並びはポータルと同じ 英語・国語・数学・理科・社会・名作（2026-12-08）。自作カードは次の「カード自作」の節。
  section('apps', 'スタディアプリ', [
    screenItem('portal', 'スタディアプリ ホーム', '英語・国語・数学・理科・社会・名作・自作カードから選ぶ'),
    contentItem('home', '英語アプリ', '英検5級〜1級の主要学習', settingsOf(...Object.values(ENGLISH_CONTENT_SETTINGS))),
    // 国語アプリの中に 現代文・古文・漢文・語彙 を置く。設定は古文・漢文・語彙の行で、それぞれ変える。
    screenItem('kokugoHome', '国語アプリ', '現代文・古文・漢文・語彙から選ぶ'),
    // 現代文は設定の値を使わないので、押すとホームがそのまま開く。
    screenItem('gendaiHome', '国語・現代文', '評論・小説・随筆の読み方のルールと読解問題'),
    contentItem('kotenList', '国語・古文', '古典単語・文法・常識・短文', settingsOf(CARD_STUDY, QUESTION_TEST, STUDY_MIX)),
    contentItem('kanbunHome', '国語・漢文', '漢語・漢文法・漢文常識・返り点', settingsOf(CARD_STUDY, QUESTION_TEST, STUDY_MIX)),
    contentItem('kokugoVocabHome', '国語・語彙', '漢字の書き・読み・四字熟語・ことわざ・抽象語句', settingsOf(CARD_STUDY, QUESTION_TEST, STUDY_MIX)),
    // 国語辞書：国語アプリの全教材の項目を、英和辞書と同じく見出し・読み・意味で引く（2026-12-12）。
    screenItem('kokugoDictionary', '国語辞書', '語彙・古文・漢文・現代文の全項目を検索'),
    // 数学の歴史のテストは、問題数・正解したら自動で次へ・出題バランスを使う。
    contentItem('mathMap', '数学アプリ', '単元マップと理解度', settingsOf(QUESTION_TEST, STUDY_MIX)),
    // 社会・理科は、重要語句の暗記（カード）と語句テスト・演習（基礎・標準・入試）を使う。
    contentItem('scienceHome', '理科アプリ', '1〜3年の要点・重要語句・演習', settingsOf(CARD_STUDY, QUESTION_TEST, STUDY_MIX)),
    contentItem('socialHome', '社会アプリ', '地理・歴史・公民の要点・重要語句・演習', settingsOf(CARD_STUDY, QUESTION_TEST, STUDY_MIX)),
    // 本文の語は、英語の作品なら英単語、古典・漢文の作品なら古典単語・漢語の暗記で学ぶ。
    contentItem('literatureLibrary', '名作に親しむ', '英語・古典・漢文の朗読', settingsOf(READ_ALOUD, WORD_STUDY, CARD_STUDY, STUDY_MIX)),
  ]),
  section('english', '英語の学習', [
    // 並びは英語アプリのホームと同じ 単語・語源・熟語・構文・文法・会話表現・英作文・基礎長文・長文・リスニング・ディクテーション・英和辞書・和英辞書（2026-12-10 利用者指定。会話表現は 2026-12-23、和英辞書は 2026-12-25）。
    englishItem('vocabLevels', '英単語', '級別・分野別・品詞別に学習'),
    englishItem('roots', '語源学習', '語源から関連英単語を一緒に暗記'),
    englishItem('phrases', '熟語・構文', '全2,104項目を検索・復習'),
    englishItem('grammar', '英文法', '級・単元ごとの参考書とテスト'),
    englishItem('conversation', '会話表現', '英語の町で暮らし、場面に合う言い方を選ぶ'),
    englishItem('writing', '英作文', '書いて使える知識にする'),
    englishItem('basicReading', '基礎長文', '級の語彙で読み、30ルールを学ぶ'),
    englishItem('readingList', '長文読解', '前から読む訳・文法・設問'),
    englishItem('listening', 'リスニング', '級別形式・本文確認・復習'),
    englishItem('dictation', 'ディクテーション', '聞き取りとつづりを結びつける'),
    englishItem('vocabSearch', '英和辞書', '単語・熟語・構文を検索'),
    // 和英辞書：カードの設定は英和辞書と同じ値を使うので、押すと画面がそのまま開く（2026-12-25）。
    screenItem('waeiDictionary', '和英辞書', '日本語から単語・熟語・構文を検索'),
  ]),
  section('support', '学習サポート', [
    actionItem('advisor', '学習アドバイザー', '今日のおすすめと優先して伸ばす分野'),
    actionItem('analytics', '学習記録とおすすめ', '正答・復習日・学習時間を確認'),
    englishItem('diagnostic', '学習診断', '28問で得意・弱点と現在地を確認'),
    screenItem('vocabCamera', '教科書から単語追加', '写真の文字を辞書と比べて保存'),
    screenItem('wordRequests', '辞書リクエスト一覧', '辞書への追加希望を確認'),
  ]),
  // 自分でカードを作るセクション。テンプレートで登録し、教科・カテゴリーで学ぶ。一覧は Excel・テキストエディタでも編集できる。
  section('cards', 'カード自作', [
    screenItem('customWords', '自作カード', 'テンプレートで作り、教科・カテゴリーで学ぶ。Excelでも編集'),
  ]),
  section('records', '保存・記録', [
    screenItem('myList', 'マイ学習ノート', 'コンテンツのメモ・単語帳・履歴'),
    screenItem('myLearning', '暗記・テストの記録', '全26教材の一覧を確認し、「覚えた／まだ」と正解・不正解を見直す'),
    screenItem('myGrammar', 'マイ文法', '保存した文法を復習'),
    screenItem('progress', '学習記録・バックアップ', '教材別の記録、学習の傾向、QR・コード'),
  ]),
  // ログイン・クラウド保存の行は紛らわしいので出さない（記録は端末へ自動保存され、QR・コードで持ち運べる）。
  section('settings', '設定', [
    actionItem('settings', '設定', 'すべての教材の設定をまとめて変える・ホームの表示'),
    actionItem('reset', '学習履歴を選んでリセット', 'すべて、または項目を選択', 'danger'),
  ]),
])

export const APP_MENU_ITEMS = Object.freeze(
  APP_MENU_SECTIONS.flatMap((menuSection) => menuSection.items),
)

export const APP_MENU_SCREEN_DESTINATIONS = Object.freeze(
  APP_MENU_ITEMS
    .filter((item) => item.kind === 'screen')
    .map((item) => item.screen),
)

export const APP_MENU_ACTIONS = Object.freeze(
  APP_MENU_ITEMS
    .filter((item) => item.kind === 'action')
    .map((item) => item.action),
)

// 押すと設定を開く教材の行。
export const APP_MENU_CONTENT_ITEMS = Object.freeze(
  APP_MENU_ITEMS.filter((item) => Array.isArray(item.settings)),
)

// メニューの行で設定の中身を短く示す名前。声と速さは「読み上げ」にまとめる。
const SETTING_SHORT_LABELS = Object.freeze({
  revealAnswers: '答えの表示',
  hideSpelling: 'スペルを隠す',
  sessionSize: '問題数',
  autoAdvanceCorrect: '自動で次へ',
  vocabMix: '出題バランス',
  wordSentenceInsert: '文章の問題',
  dailyGoal: '1日の目標',
  ttsRate: '読み上げ',
  ttsVoiceURI: '読み上げ',
  ttsJapaneseVoiceURI: '読み上げ',
  autoSpeak: '自動で発音',
  speechRange: '読み上げ',
  showPhonetic: '発音記号',
})

/** メニューの教材の行に出す、その教材で変えられる設定の名前（1行に収まる3つまで）。 */
// 1日の目標の数え方。教材の呼び方に合わせ、まとめて変える行は「語」で示す。
const DAILY_GOAL_UNITS = Object.freeze({
  phrases: '項目',
  kotenList: '項目',
  kanbunHome: '項目',
  kokugoVocabHome: '語',
  socialHome: '語句',
  scienceHome: '語句',
})

export function dailyGoalUnit(scopes) {
  const units = new Set((scopes ?? []).map((scope) => DAILY_GOAL_UNITS[scope] ?? '語'))
  return units.size === 1 ? [...units][0] : '語'
}

export function contentSettingsSummary(item) {
  const labels = [...new Set((item.settings ?? []).map((id) => SETTING_SHORT_LABELS[id]))]
  if (!labels.length) return '変えられる設定はありません'
  return labels.length > 3 ? `${labels.slice(0, 3).join('・')} など` : labels.join('・')
}

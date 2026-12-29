// 縦書きの国語アプリ全31画面が出す見方と項目を、開き方の並びにする（tests/kokugo-vertical-*.test.mjs が使う）。
import { APP_HOMES } from '../src/lib/appHome.js'
import { KOTEN_CULTURE } from '../src/data/koten-culture.js'
import { KOTEN_GRAMMAR_SYSTEMS } from '../src/data/koten-grammar-systems.js'
import { KANBUN_GRAMMAR_SYSTEMS } from '../src/data/kanbun-grammar-systems.js'
import { GENDAI_COURSES } from '../src/data/gendai/index.js'
import { KOKUGO_VOCAB, KOKUGO_VOCAB_DOMAINS } from '../src/data/kokugo-vocab/index.js'
import { ABSTRACT_THEMES } from '../src/data/kokugo-vocab/abstract-themes.js'
import { KOKUGO_DICTIONARY_ENTRIES } from '../src/lib/kokugoDictionary.js'
import { longestText, representatives } from './representatives.mjs'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { KOTEN_WORDS } from '../src/data/koten.js'
import { KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KANBUN_COLLECTIONS } from '../src/data/kanbun-content.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { KANBUN_READINGS } from '../src/data/kanbun-readings.js'

// 国語アプリと、その中のアプリ（現代文・古文・漢文・語彙）の全画面（利用者「国語アプリ以下を全て縦書きレイアウトにしなさい。」）。
export const VERTICAL_SCREENS = Object.freeze(APP_HOMES.filter((home) => home.id === 'kokugo' || home.parent === 'kokugo').flatMap((home) => home.screens))

const one = (screen, act, items, extra = {}) => items.map((item) => ({
  label: `${screen} ${item.id}`, screen, act, item, params: { ids: [item.id], preserveOrder: true, ...extra },
}))

// 語彙（漢字の書き・読み・四字熟語・ことわざ・抽象語句）と国語辞書の詳しい欄は数が多く、同じ形に文を流すだけなので、
// 分野と段ごとに、文のいちばん長いものと最初のものを開く（tests/representatives.mjs）。全語の表と裏は 2026-12-29 に一度全件を流した
// （FULL_VOCAB_ITEMS）。
const texts = (item) => Object.values(item).filter((value) => typeof value === 'string')
const vocabWords = representatives(KOKUGO_VOCAB, {
  group: (item) => `${item.domain} ${item.level}`,
  measures: {
    見出し: (item) => longestText(item.title), 読み: (item) => longestText(item.yomi), 意味: (item) => longestText(item.meaning),
    文: (item) => longestText(item.sentence), 注: (item) => longestText(item.note), 全部: (item) => texts(item).join('').length,
  },
})
const vocabItems = (words) => [
  ...words.flatMap((item) => one('kokugoVocabStudy', 'flip', [item], { domain: item.domain })),
  ...words.flatMap((item) => one('kokugoVocabQuiz', 'answer', [item], { domain: item.domain })),
]
export const FULL_VOCAB_ITEMS = vocabItems(KOKUGO_VOCAB)
const dictionaryEntries = representatives(KOKUGO_DICTIONARY_ENTRIES, {
  group: (entry) => entry.type,
  measures: { 見出し: (entry) => entry.head.length, 意味: (entry) => entry.meaning.length, 欄: (entry) => entry.fields.length, 文: (entry) => longestText(entry.fields.map((field) => field.text)) },
})

// ホーム・一覧・準備の画面の、見方の全部。act … rows：一覧の続きを最後まで出す ／ expand：開け閉めする欄を全部開く
const view = (screen, params = {}, act = null) => ({ label: `${screen} ${JSON.stringify(params)}${act ? ` ${act}` : ''}`, screen, act, params })
const LIST = { view: 'list' }
export const VIEW_ITEMS = [
  view('kokugoHome'), view('kokugoVocabHome'), view('kanbunHome'),
  ...KOKUGO_VOCAB_DOMAINS.flatMap(({ id: domain }) => [view('kokugoVocab', { domain }), view('kokugoVocab', { domain, ...LIST }, 'rows'), view('kokugoVocab', { domain, ...LIST, filtersOpen: true })]),
  ...GENDAI_COURSES.flatMap(({ id: course }) => [view('gendaiHome', { course }), view('gendaiRules', { course }, 'expand')]),
  ...GENDAI_PASSAGES.map(({ id: passageId }) => view('gendaiKeyPoints', { passageId }, 'expand')),
  view('kotenList'), view('kotenList', { view: 'vocab' }), view('kotenList', { view: 'groups' }, 'expand'), view('kotenList', LIST, 'rows'), view('kotenList', { ...LIST, filtersOpen: true }),
  view('kotenInterpretationList'), view('kotenInterpretationPrep', { ids: KOTEN_INTERPRETATIONS.slice(0, 12).map(({ id }) => id), title: '短文' }, 'expand'),
  view('kotenGrammar'), view('kotenGrammar', LIST, 'rows'), view('kotenGrammar', { ...LIST, filtersOpen: true }),
  ...KOTEN_GRAMMAR_SYSTEMS.map(({ id: system }) => view('kotenGrammar', { view: 'systems', system })),
  view('kotenCulture'), view('kotenCulture', LIST, 'rows'), view('kotenCulture', { ...LIST, filtersOpen: true }),
  ...Object.keys(KANBUN_COLLECTIONS).flatMap((domain) => [view('kanbunCatalog', { domain }), view('kanbunCatalog', { domain, ...LIST }, 'rows'), view('kanbunCatalog', { domain, ...LIST, filtersOpen: true })]),
  view('kanbunCatalog', { domain: 'vocab', view: 'groups' }, 'expand'),
  ...KANBUN_GRAMMAR_SYSTEMS.map(({ id: system }) => view('kanbunCatalog', { domain: 'grammar', view: 'systems', system })),
  view('kanbunKundoku'), view('kanbunReading'),
  view('kokugoDictionary'), view('kokugoDictionary', { q: '月' }, 'rows'),
  ...ABSTRACT_THEMES.map(({ id: theme }) => view('kokugoDictionary', { theme })),
  // 詳しい欄（窓）。
  ...dictionaryEntries.map((entry) => ({ ...view('kokugoDictionary', { q: entry.head, group: entry.group }, 'entry'), label: `kokugoDictionary ${entry.id}`, entry: entry.id })),
]

// act … 開いたあとにすること（flip：めくる ／ answer：選んで答え合わせ ／ order：漢字を順に押して答え合わせ ／ all：全部の問題に答える）
export const VERTICAL_ITEMS = [
  ...VIEW_ITEMS,
  ...one('kotenCultureStudy', 'flip', KOTEN_CULTURE),
  ...one('kotenCultureQuiz', 'answer', KOTEN_CULTURE),
  ...vocabItems(vocabWords),
  ...GENDAI_PASSAGES.flatMap((item) => ['prep', 'words', 'svoc', 'check'].map((readingView) => ({
    label: `gendaiLesson ${item.id} ${readingView}`, screen: 'gendaiLesson', act: readingView === 'check' ? 'all' : null, item, params: { passageId: item.id, readingView },
  }))),
  ...one('kotenStudy', 'flip', KOTEN_WORDS),
  ...one('kotenQuiz', 'answer', KOTEN_WORDS),
  ...KOTEN_WORDS.map((item) => ({ label: `kotenWordDetail ${item.id}`, screen: 'kotenWordDetail', act: null, item, params: { id: item.id } })),
  ...one('kotenInterpretationQuiz', 'answer', KOTEN_INTERPRETATIONS),
  ...one('kotenGrammarStudy', 'flip', KOTEN_GRAMMAR),
  ...one('kotenGrammarQuiz', 'answer', KOTEN_GRAMMAR),
  ...Object.entries(KANBUN_COLLECTIONS).flatMap(([domain, collection]) => {
    const items = Array.isArray(collection) ? collection : collection.items
    return [...one('kanbunStudy', 'flip', items, { domain }), ...one('kanbunQuiz', 'answer', items, { domain })]
  }),
  ...one('kanbunKundokuQuiz', 'order', KANBUN_KUNDOKU_EXERCISES),
  ...one('kanbunReadingQuiz', 'answer', KANBUN_READINGS),
]

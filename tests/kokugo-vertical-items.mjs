// 縦書きの11画面が出す全項目を、開き方の並びにする（tests/kokugo-vertical-app.test.mjs が使う）。
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { KOTEN_WORDS } from '../src/data/koten.js'
import { KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KANBUN_COLLECTIONS } from '../src/data/kanbun-content.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { KANBUN_READINGS } from '../src/data/kanbun-readings.js'

// 縦書きにするのは、現代文・古文・漢文の読む画面だけ（利用者「上部メニューが右側に変わるのは縦書きのコンテンツ、現代文・古文・漢文だけに」）。
export const VERTICAL_SCREENS = Object.freeze([
  'gendaiLesson', 'kotenStudy', 'kotenQuiz', 'kotenWordDetail', 'kotenInterpretationQuiz', 'kotenGrammarStudy',
  'kotenGrammarQuiz', 'kanbunStudy', 'kanbunQuiz', 'kanbunKundokuQuiz', 'kanbunReadingQuiz',
])

const one = (screen, act, items, extra = {}) => items.map((item) => ({
  label: `${screen} ${item.id}`, screen, act, item, params: { ids: [item.id], preserveOrder: true, ...extra },
}))

// act … 開いたあとにすること（flip：めくる ／ answer：選んで答え合わせ ／ order：漢字を順に押して答え合わせ ／ all：全部の問題に答える）
export const VERTICAL_ITEMS = [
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

// 数の食い違いのテストに渡す学習の記録。アプリの操作で付く記録に加え、
// 旧版の記録（暗記とテストの内訳がない）と、学習の痕跡がない記録（空の入れ物）も入れる。
import { useStore } from '../src/store/useStore.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'

const RESULTS = ['remembered', 'forgot', 'correct', 'wrong', 'unknown']

export const NUMBER_DISPLAY_RECORD_SEEDS = Object.freeze([
  { id: 'app', label: 'アプリの操作で付けた記録' },
  { id: 'legacy', label: '旧版の記録（箱と正誤だけ）をまぜた記録' },
  { id: 'stub', label: '学習の痕跡がない入れ物をまぜた記録' },
])

const SRS_STORES = [...new Set(LEARNING_CONTENTS.filter((content) => content.kind === 'srs').map((content) => content.store))]

export function seededLearningState(seed) {
  const original = useStore.getState()
  useStore.setState({
    ...Object.fromEntries(SRS_STORES.map((store) => [store, {}])),
    spellingSrs: {},
    contentQuizResults: {},
  })
  try {
    for (const content of LEARNING_CONTENTS) {
      if (content.kind !== 'srs') continue
      content.items.forEach((item, index) => {
        if (index % 3) return
        useStore.getState().reviewLearningContent(content.id, item.id, RESULTS[index % RESULTS.length])
        if (index % 2) useStore.getState().reviewLearningContent(content.id, item.id, RESULTS[(index + 1) % RESULTS.length])
      })
    }
    const state = useStore.getState()
    const today = Math.floor(Date.now() / 86400000)
    const extra = {}
    for (const content of LEARNING_CONTENTS) {
      if (content.kind !== 'srs') continue
      const srs = { ...(extra[content.store] ?? state[content.store]) }
      content.items.forEach((item, index) => {
        if (index % 3 !== 1) return
        if (seed.id === 'legacy') {
          srs[item.id] = index % 2
            ? { box: 4, correct: 3, wrong: 0, due: today + 5, last: today - 9 }
            : { box: 1, correct: 1, wrong: 2, due: today - 1, last: today - 2 }
        }
        if (seed.id === 'stub') {
          srs[item.id] = [{}, { box: 0 }, { memory: {} }, { test: {} }][index % 4]
        }
      })
      extra[content.store] = srs
    }
    return { ...state, ...extra }
  } finally {
    useStore.setState(original, true)
  }
}

// 中学・準2級〜1級の語の語法が、単語カードの「使い方・使い分け」の欄に出る（requests/2026-12-25-junior-word-usage-cards.json・2026-12-25-high-word-usage-cards.json・2026-12-25-top-word-usage-cards.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { WORD_USAGE_JUNIOR } from '../src/data/word-usage-junior.js'
import { WORD_USAGE_HIGH } from '../src/data/word-usage-high.js'
import { WORD_USAGE_TOP } from '../src/data/word-usage-top.js'

const escape = (value) => value.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

test('語法のある全語で、使う形・例・まちがえやすい例が欄に出て、語法のない語には出ない', async () => {
  const vite = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
  try {
    const { WordUsageRule } = await vite.ssrLoadModule('/src/components/WordUsageRule.jsx')
    const { splitUsageWrong } = await vite.ssrLoadModule('/src/lib/wordUsageRule.js')
    const missing = []
    for (const [id, rule] of Object.entries({ ...WORD_USAGE_JUNIOR, ...WORD_USAGE_HIGH, ...WORD_USAGE_TOP })) {
      const html = renderToStaticMarkup(React.createElement(WordUsageRule, { rule }))
      const wrong = splitUsageWrong(rule[4])
      const mark = wrong.text ? (wrong.note ? '△' : '×') : ''
      if (![rule[0], rule[2], wrong.text].every((text) => html.includes(escape(text))) || !html.includes(mark)) missing.push(id)
    }
    assert.deepEqual(missing, [])

    // 辞書・一覧の詳細（WordDetail）は、暗記カードと同じ部品 WordStudyCard でカードを描く（tests/detail-uses-study-card.test.mjs）。
    const { useStore } = await vite.ssrLoadModule('/src/store/useStore.js')
    const { WordDetailScreen } = await vite.ssrLoadModule('/src/screens/WordDetail.jsx')
    const card = (id) => {
      // サーバーで描くときは、ストアの初期の状態が使われる。
      useStore.getInitialState().params = { id }
      return renderToStaticMarkup(React.createElement(WordDetailScreen))
    }
    const own = card('own')
    assert.match(own, /data-word-usage-rule/)
    assert.match(own, /I want my own room\./)
    assert.match(own, /I want an own room\./)
    const comply = card('comply')
    assert.match(comply, /You must comply with the rules\./)
    assert.match(comply, /You must comply the rules\./)
    assert.match(card('abstain'), /She abstained from eating meat\./)
    assert.doesNotMatch(card('kitchen'), /data-word-usage-rule/)
  } finally {
    await vite.close()
  }
})

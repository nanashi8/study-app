// 一覧から開く暗記の部品（src/lib/catalogStudy.js）の確かめ（requests/2026-12-09-catalog-detail-to-study.json）。
// 押した行から回した並び、教材にない行では開かないこと、戻ったときに記録が変わった項目だけを答えたものにすること、
// 見ていたカード（答えていればその次）を返すことを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CATALOG_STUDY_CONTENTS,
  catalogStudyKnows,
  catalogStudyLaunch,
  noteCatalogStudyFocus,
  openCatalogStudy,
  rotateFrom,
  settleCatalogStudy,
} from '../src/lib/catalogStudy.js'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'

const emptyProgress = () => ({ srs: {}, etymologySrs: {}, kotenSrs: {}, kotenGrammarSrs: {}, kotenCultureSrs: {}, kanbunVocabSrs: {}, kanbunGrammarSrs: {}, kanbunCultureSrs: {}, socialTermSrs: {}, scienceTermSrs: {} })

test('押した行から回した並びにする（末尾の次は先頭へ）', () => {
  assert.deepEqual(rotateFrom(['a', 'b', 'c', 'd'], 'c'), ['c', 'd', 'a', 'b'])
  assert.deepEqual(rotateFrom(['a', 'b'], 'x'), ['a', 'b'])
})

test('暗記のある16教材はどれも暗記の画面を開け、戻り先と一覧の名前を運ぶ', () => {
  // 2026-12-11、国語の語彙の漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  assert.equal(CATALOG_STUDY_CONTENTS.length, 16)
  for (const contentId of CATALOG_STUDY_CONTENTS) {
    const content = LEARNING_CONTENTS.find((item) => item.id === contentId)
    const ids = content.items.slice(0, 5).map((item) => item.id)
    const launch = catalogStudyLaunch({ contentId, ids, startId: ids[2], listKey: `test:${contentId}`, back: { screen: 'x', params: { a: 1 } }, progressState: emptyProgress() })
    assert.ok(launch, contentId)
    assert.match(launch.screen, /Study$/, contentId)
    assert.deepEqual(launch.params.returnTo, { screen: 'x', params: { a: 1 } })
    assert.equal(launch.params.catalogStudy.listKey, `test:${contentId}`)
    const order = launch.params.source?.ids ?? launch.params.ids
    assert.deepEqual(order, [ids[2], ids[3], ids[4], ids[0], ids[1]], contentId)
    settleCatalogStudy(`test:${contentId}`, emptyProgress())
  }
})

test('教材にない行（長文だけの表現など）と暗記のない教材では開かない', () => {
  assert.equal(catalogStudyKnows('vocab', 'no-such-word-id'), false)
  assert.equal(catalogStudyLaunch({ contentId: 'vocab', ids: ['book', 'no-such-word-id'], startId: 'no-such-word-id', listKey: 'k', back: {} }), null)
  assert.equal(catalogStudyLaunch({ contentId: 'grammar', ids: ['x'], startId: 'x', listKey: 'k', back: {} }), null)
  assert.equal(openCatalogStudy('k'), null)
})

test('戻ったとき、記録が変わった項目だけを答えたものにし、見ていたカード（答えていれば答えていない次）を返す', () => {
  const ids = ['book', 'friend', 'school', 'animal']
  const progress = emptyProgress()
  catalogStudyLaunch({ contentId: 'vocab', ids, startId: 'friend', listKey: 'k2', back: {}, progressState: progress })
  const now = Date.now()
  const answeredState = { ...progress, srs: { friend: { box: 1, correct: 1, wrong: 0, due: 0, last: now, lastStudiedAt: now, lastResult: 'known' } } }
  noteCatalogStudyFocus('k2', 'school')
  const result = settleCatalogStudy('k2', answeredState)
  assert.ok(result.answered.includes('friend'), JSON.stringify(result))
  assert.ok(!result.answered.includes('school'))
  assert.equal(result.focusId, 'school')
  // 1回で閉じる
  assert.equal(settleCatalogStudy('k2', answeredState), null)

  // 見ていたカードの控えがなければ、答えていない最初のカード
  catalogStudyLaunch({ contentId: 'vocab', ids, startId: 'book', listKey: 'k3', back: {}, progressState: progress })
  assert.equal(settleCatalogStudy('k3', progress).focusId, 'book')
})

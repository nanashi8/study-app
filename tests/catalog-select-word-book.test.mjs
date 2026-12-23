// 一覧を確認で選んだ項目を登録先の単語帳へまとめて入れる仕組みの確認（依頼台帳 requests/2026-12-15-catalog-select-word-book.json）。
// 画面を開かずに確かめられるもの：単語帳の上限が1,000項目であること、教材と単語帳の種類の対応が全教材の全項目で正しいこと、
// まとめて入れる処理（ストアの addToWordBookSlot）の全ての場合と知らせの文、一覧の3つの部品が選択の部品を使うこと。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { NOTEBOOK_LIMITS, createLearningNotebook, createStarterLearningNotebook } from '../src/lib/learningNotebook.js'
import { resolveNotebookItem } from '../src/lib/learningNotebookCatalog.js'
import { CATALOG_NOTEBOOK_DOMAINS, catalogNotebookDomain, catalogWordBookRefs } from '../src/lib/catalogWordBook.js'
import { wordBookAddAction, wordBookSlotNotice, wordBookSlotStatus } from '../src/lib/wordBookSlot.js'
import { useStore } from '../src/store/useStore.js'
import { ALL_WORDS } from '../src/data/vocab.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

// 単語帳に入る種類がない教材（読む・書く・解く1件ずつの教材）。
// 2026-12-23、会話表現は場面の中で学び直す教材（言い直しは町の復習が受け持つ）なので、単語帳には入れない（requests/2026-12-23-conversation-story.json）。
const NO_DOMAIN = ['reading', 'basic-reading', 'conversation', 'writing', 'gendai', 'literature', 'math', 'math-history', 'math-exam', 'math-calc']

test('単語帳は1冊1,000項目まで入る', () => {
  assert.equal(NOTEBOOK_LIMITS.itemsPerSet, 1000)
  const status = wordBookSlotStatus(createStarterLearningNotebook(), ['vocab:abandon'])
  assert.equal(status.room, 1000)
})

test('一覧の全教材の全項目が、そのままの ID で単語帳の項目になる（単語帳に入らない10教材を除く）', () => {
  let checked = 0
  const missing = []
  for (const content of LEARNING_CONTENTS) {
    const domain = catalogNotebookDomain(content.id)
    if (NO_DOMAIN.includes(content.id)) {
      assert.equal(domain, null, `${content.id} は単語帳に入らない`)
      continue
    }
    assert.ok(domain, `${content.id} に単語帳の種類がない`)
    for (const item of content.items) {
      checked += 1
      if (!resolveNotebookItem(domain, item.id)) missing.push(`${content.id}:${item.id}`)
    }
    assert.equal(catalogWordBookRefs(content.id, content.items.map((item) => item.id)).length, content.items.length)
  }
  assert.deepEqual(missing.slice(0, 20), [])
  // 対応表は教材の一覧のどれかの教材だけを持つ。
  const ids = new Set(LEARNING_CONTENTS.map((content) => content.id))
  for (const id of Object.keys(CATALOG_NOTEBOOK_DOMAINS)) assert.ok(ids.has(id), `対応表の ${id} は教材にない`)
  assert.equal(Object.keys(CATALOG_NOTEBOOK_DOMAINS).length + NO_DOMAIN.length, LEARNING_CONTENTS.length)
  const total = LEARNING_CONTENTS.filter((content) => !NO_DOMAIN.includes(content.id))
    .reduce((sum, content) => sum + content.items.length, 0)
  assert.equal(checked, total)
})

test('まとめて入れる：入っていない項目だけを入れ、外さない。空きを超えるときは1つも入れない', () => {
  const original = useStore.getState()
  try {
    useStore.setState({ learningNotebook: createStarterLearningNotebook() })
    const book = () => useStore.getState().learningNotebook.sets[0]
    const add = (refs) => useStore.getState().addToWordBookSlot(refs)

    // 選んでいない。
    assert.equal(add([]).action, 'none')
    // 入れる。
    const first = add(['vocab:abandon', 'vocab:ability'])
    assert.equal(first.action, 'add')
    assert.equal(first.added, 2)
    assert.deepEqual(book().refs, ['vocab:abandon', 'vocab:ability'])
    // 一部が入っていれば、入っていない分だけを入れる。
    const partial = add(['vocab:abandon', 'phrases:idm_look_at'])
    assert.equal(partial.action, 'add')
    assert.equal(partial.added, 1)
    // 全部入っていても外さない（単語帳ボタンとの違い）。
    const again = add(['vocab:abandon', 'vocab:ability'])
    assert.equal(again.action, 'present')
    assert.equal(book().refs.length, 3)

    // 空き（1,000 - 3 = 997）を超えるときは1つも入れず、空きを返す。
    const many = ALL_WORDS.slice(0, 1200).map((word) => `vocab:${word.id}`)
    const before = book().refs.length
    const over = add(many)
    assert.equal(over.action, 'over')
    assert.equal(over.room, 997)
    assert.equal(over.requested, many.length - 2)
    assert.equal(book().refs.length, before)
    // ちょうど空きに収まれば入る。
    const fits = ALL_WORDS.filter((word) => !['abandon', 'ability'].includes(word.id)).slice(0, 997).map((word) => `vocab:${word.id}`)
    assert.equal(add(fits).action, 'add')
    assert.equal(book().refs.length, 1000)
    assert.equal(add(['vocab:zone']).action, 'over')

    // 単語帳が1冊もない。
    useStore.setState({ learningNotebook: createLearningNotebook() })
    assert.equal(add(['vocab:abandon']).action, 'noBook')
  } finally {
    useStore.setState(original, true)
  }
})

test('まとめて入れた結果の判定と知らせの文', () => {
  const status = (over) => ({ refs: ['a', 'b', 'c'], book: { id: 'x' }, present: 1, room: over ? 1 : 5 })
  assert.equal(wordBookAddAction(status(false)), 'add')
  assert.equal(wordBookAddAction(status(true)), 'over')
  assert.equal(wordBookAddAction({ refs: ['a'], book: { id: 'x' }, present: 1, room: 0 }), 'present')
  assert.equal(wordBookAddAction({ refs: ['a'], book: null, present: 0, room: 0 }), 'noBook')
  assert.equal(wordBookAddAction({ refs: [], book: null, present: 0, room: 0 }), 'none')

  const refs = ALL_WORDS.slice(0, 1500).map((word) => `vocab:${word.id}`)
  assert.equal(
    wordBookSlotNotice({ action: 'over', bookTitle: 'マイ単語', room: 997, requested: 1500 }, { refs }),
    '「マイ単語」の空きは997項目です。選んだ1,500語は入りません',
  )
  assert.equal(
    wordBookSlotNotice({ action: 'add', bookTitle: 'マイ単語', requested: 1500, added: 1500 }, { refs }),
    '「マイ単語」に入れました（1,500語）',
  )
  assert.equal(
    wordBookSlotNotice({ action: 'present', bookTitle: 'マイ単語' }, { refs: refs.slice(0, 2) }),
    '「マイ単語」に全部入っています（2語）',
  )
})

test('一覧を確認の3つの部品が、選択の部品を使い、選んでいるあいだは行を押すと選ぶ', () => {
  for (const path of ['src/components/NormalLearningRecordList.jsx', 'src/screens/VocabDecks.jsx', 'src/components/LearningContentCatalog.jsx']) {
    const source = read(path)
    assert.match(source, /useCatalogWordBookSelection\(/, `${path}: 選択の状態`)
    assert.match(source, /<CatalogWordBookSelect /, `${path}: 下部の選択の操作`)
    assert.match(source, /selection\.toggle\(/, `${path}: 行を押すと選ぶ`)
  }
  const tools = read('src/components/CatalogTools.jsx')
  assert.match(tools, /ref=\{setCatalogSelectButtonSlot\}/, '「一覧」の1段目に「選ぶ」の置き場')
  assert.match(tools, /ref=\{setCatalogSelectBarSlot\}/, '「一覧」の2段に重ねる選択の操作の置き場')
  const row = read('src/components/VocabularyHistoryRow.jsx')
  assert.match(row, /if \(selecting\) return\n/, '選んでいるあいだはスワイプで記録しない')
})

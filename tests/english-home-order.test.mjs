// 英語アプリのホーム「コンテンツを選ぶ」の並び（2026-12-10 利用者指定）。
// 単語・語源・熟語・構文・文法・英作文・基礎長文・長文・リスニング・ディクテーション・英和辞書・自作カード。
// 2026-12-23、会話表現を文法と英作文の間に足した（requests/2026-12-23-conversation-story.json。ほかの並びは変えない）。
// 2026-12-25、和英辞書を英和辞書のすぐ後に足した（requests/2026-12-25-waei-dictionary.json。ほかの並びは変えない）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const EXPECTED = ['単語', '語源', '熟語・構文', '文法', '会話表現', '英作文', '基礎長文', '長文', 'リスニング', 'ディクテーション', '英和辞書', '和英辞書']

test('英語アプリのホームの教材ボタン全13個が、利用者の指定した順に並ぶ', async () => {
  const home = await readFile(new URL('../src/screens/Home.jsx', import.meta.url), 'utf8')
  const block = home.match(/const PRIMARY_LEARNING_MODES = \[([\s\S]*?)\n\]/)?.[1] ?? ''
  const labels = [...block.matchAll(/label: '([^']+)'/g)].map((match) => match[1])
  assert.deepEqual(labels, EXPECTED)

  // 自作カードは教材のボタンを並べたすぐ後、同じ枠の最後に1つだけ置く。
  const group = home.match(/data-home-mode-group="primary">([\s\S]*?)<\/div>/)?.[1] ?? ''
  const mapAt = group.indexOf('PRIMARY_LEARNING_MODES.map')
  const customAt = group.indexOf('<CustomCardsMenuButton subject="english" />')
  assert.ok(mapAt >= 0 && customAt > mapAt, '自作カードが教材の後に並んでいない')
  assert.equal(group.match(/<[A-Z]\w*/g).filter((tag) => tag !== '<LearningModeButton').join(','), '<CustomCardsMenuButton')
  assert.equal((home.match(/CustomCardsMenuButton subject=/g) ?? []).length, 1)
})

test('上部のメニューの「英語の学習」の節も、英語の教材12行がホームと同じ順に並ぶ', async () => {
  const { APP_MENU_SECTIONS } = await import('../src/lib/appMenu.js')
  const english = APP_MENU_SECTIONS.find((section) => section.id === 'english')
  assert.deepEqual(english.items.map((item) => item.screen), [
    'vocabLevels', 'roots', 'phrases', 'grammar', 'conversation', 'writing', 'basicReading', 'readingList', 'listening', 'dictation', 'vocabSearch', 'waeiDictionary',
  ])
  // ディクテーションはほかの節に二重に並ばない。
  const screens = APP_MENU_SECTIONS.flatMap((section) => section.items.map((item) => item.screen)).filter(Boolean)
  assert.equal(screens.filter((screen) => screen === 'dictation').length, 1)
})

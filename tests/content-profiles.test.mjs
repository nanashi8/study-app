// 教材の表（scripts/content-profiles.mjs、スキル adapt-skills）の確かめ（2026-12-09、requests/2026-12-09-catalog-state-persist.json）。
// 全教材（LEARNING_CONTENTS）が表にあり、どの教材にもデータ・画面・関係するテストが見つかり、
// 表の正規表現が別の教材のデータを広く取りこんでいないこと、道具が教材の表・変えたファイルから引けることを止める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { PROFILES, contentProfile, profilesForFiles, screenFiles } from '../scripts/content-profiles.mjs'

test('全34教材が表にあり、表にあるのは今の教材だけ', () => {
  const ids = LEARNING_CONTENTS.map((content) => content.id).sort()
  // 2026-12-11、国語の語彙の漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-11、数学の入試の計算を足した（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-23、会話表現を足した（requests/2026-12-23-conversation-story.json）。
  // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）で34。
  assert.equal(ids.length, 34)
  assert.deepEqual(Object.keys(PROFILES).sort(), ids)
})

test('どの教材にもデータ・画面・関係するテストが見つかり、教材の主画面が画面に入る', () => {
  const screens = screenFiles()
  const problems = []
  for (const content of LEARNING_CONTENTS) {
    const profile = contentProfile(content.id)
    if (!profile.data.length) problems.push(`${content.id}: データがない`)
    if (!profile.tests.length) problems.push(`${content.id}: 関係するテストがない`)
    if (!screens[content.screen]) problems.push(`${content.id}: 主画面 ${content.screen} が App.jsx にない`)
    else if (!PROFILES[content.id].screens.test(content.screen)) problems.push(`${content.id}: 主画面 ${content.screen} が表の画面に入らない`)
  }
  assert.deepEqual(problems, [])
})

test('データの正規表現は、ほかの教材群のデータを取りこまない（英語・古典・漢文・数学・社会理科で重ならない）', () => {
  const groupOf = (id) => (id.startsWith('koten') ? 'koten' : id.startsWith('kanbun') ? 'kanbun' : id.startsWith('math') ? 'math'
    : /^(social|science)/.test(id) ? 'subjects' : id === 'gendai' ? 'gendai' : id === 'literature' ? 'literature'
      : id.startsWith('kokugo') ? 'kokugo' : 'english')
  const owners = new Map()
  for (const id of Object.keys(PROFILES)) {
    for (const path of contentProfile(id).data) {
      if (!owners.has(path)) owners.set(path, new Set())
      owners.get(path).add(groupOf(id))
    }
  }
  const mixed = [...owners].filter(([, groups]) => groups.size > 1).map(([path, groups]) => `${path}: ${[...groups].join('・')}`)
  assert.deepEqual(mixed, [])
})

test('道具は教材の表と、変えたファイルから先に流すテストを出し、知らない id では止まる', () => {
  const run = (...args) => spawnSync(process.execPath, ['scripts/content-profiles.mjs', ...args], { encoding: 'utf8' })
  const table = run('gendai')
  assert.equal(table.status, 0)
  assert.match(table.stdout, /## データ/)
  assert.match(table.stdout, /scripts\/checks\/gendai-content-review\.mjs/)
  assert.equal(run('no-such').status, 1)
  const files = profilesForFiles(['src/data/gendai/passages.js'])
  assert.deepEqual(files.ids, ['gendai'])
  assert.ok(files.tests.includes('tests/gendai-content.test.mjs'))
})

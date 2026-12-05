// 社会の語句テストの「書いて答える」（依頼台帳 requests/2026-12-01-junior-social-80.json の term-write）。
// 社会の全語句（中学3冊と高校4冊）と理科の全語句（中学3冊と高校の物理）を書いて答えられる：意味の文に語句そのものが入っていない、同じ冊にほかの語句と同じ意味の文がない、
// 書いた語句（と別の書き方）が正解になり、どの書き方も同じ冊のほかの語句の正解にならない。中学の語句の別の書き方は、
// 解説に「〜ともいう／〜ともよばれる」とある同じものの名前（愛称は入れない）。画面は 375px の Chromium で確かめる。
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import {
  ALL_SUBJECT_UNITS, SUBJECTS, TERM_WRITE_SUBJECTS, checkTermWrite, normalizeWrittenTerm, termWriteAnswers,
} from '../src/data/subjects/index.js'
import { startSubjectScreens } from './subject-screen-harness.mjs'

const units = ALL_SUBJECT_UNITS.filter((unit) => TERM_WRITE_SUBJECTS.includes(unit.subject))
const terms = units.flatMap((unit) => unit.terms.map((term) => ({ ...term, book: unit.book })))
const JUNIOR = ['geography', 'history', 'civics']

test('書いて答えられるのは社会の全語句（中学3冊・高校4冊）と理科の全語句（中学3冊・高校の物理・化学）', () => {
  // 2026-12-03 に中学の理科の全語句（578語。同じ日に17語足して595語）も書いて答えられるようにした（requests/2026-12-02-choice-match-science-100.json）。
  assert.deepEqual(TERM_WRITE_SUBJECTS, ['social', 'science'])
  // 2026-12-01 に中学の語句「紫式部」「平清盛」を足した（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-04、高校の地理総合・歴史総合に語句240語を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究に語句250語を足した。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた社会の語句46語を足した（exam-90）。
  assert.equal(terms.filter((term) => term.subject === 'social').length, 4890 + 240 + 250 + 46 + 44)
  assert.equal(terms.filter((term) => JUNIOR.includes(term.book)).length, 2906)
  // 2026-12-04 に高校の物理の語句468語と化学の語句480語を足した（requests/2026-12-04-high-school-common-test-100.json）。
  // 2026-12-05、化学に共通テストの評価で見つけた抜けを埋めた語句11語を足した（exam-90）。
  assert.equal(terms.filter((term) => term.subject === 'science').length, 1543 + 11)
  assert.equal(terms.filter((term) => term.book === 'physics').length, 468)
  assert.equal(terms.filter((term) => term.book === 'chemistry').length, 480 + 11)
})

test('意味の文に語句そのもの（と別の書き方）が入っていない', () => {
  const problems = terms.flatMap((term) => termWriteAnswers(term)
    .filter((answer) => normalizeWrittenTerm(term.meaning).includes(normalizeWrittenTerm(answer)))
    .map((answer) => `${term.id} ${term.term}: 意味に「${answer}」`))
  assert.deepEqual(problems, [])
})

test('同じ冊に、ほかの語句と同じ意味の文がない（意味から1つの語句に決まる）', () => {
  const seen = new Map()
  const problems = []
  for (const term of terms) {
    const key = `${term.book}|${normalizeWrittenTerm(term.meaning)}`
    if (seen.has(key)) problems.push(`${term.book}: ${seen.get(key)} と ${term.term} の意味が同じ`)
    else seen.set(key, term.term)
  }
  assert.deepEqual(problems, [])
})

test('書いた語句と別の書き方が正解になり、同じ冊のほかの語句の正解にならない', () => {
  const owners = new Map()
  const problems = []
  for (const term of terms) {
    for (const answer of termWriteAnswers(term)) {
      if (!checkTermWrite(term, answer)) problems.push(`${term.id}: 「${answer}」が正解にならない`)
      if (!checkTermWrite(term, ` ${answer.normalize('NFKC')} `)) problems.push(`${term.id}: 空白つきの「${answer}」が正解にならない`)
      const key = `${term.book}|${normalizeWrittenTerm(answer)}`
      const owner = owners.get(key)
      if (owner && owner !== term.term) problems.push(`${term.book}: 「${answer}」が ${owner} と ${term.term} の両方の正解`)
      owners.set(key, term.term)
    }
    if (checkTermWrite(term, '')) problems.push(`${term.id}: 空の答えが正解になる`)
  }
  assert.deepEqual(problems, [])
  const withAccept = terms.filter((term) => term.accept.length)
  assert.ok(withAccept.length >= 60, `別の書き方のある語句 ${withAccept.length}`)
  const sample = terms.find((term) => term.term === '滝沢馬琴')
  assert.ok(checkTermWrite(sample, '曲亭馬琴'))
  assert.ok(!checkTermWrite(sample, '滝沢'))
})

let screens
before(async () => {
  screens = await startSubjectScreens({ cacheDir: 'node_modules/.vite-subject-term-write-test' })
})
after(async () => {
  await screens?.close()
})

test('語句テストの画面（375px）：単元の「語句を書いて答える」から開き、書いた答えで正解・不正解・わからないを決める', async () => {
  const { page, open, settle, overflow } = screens
  const meta = SUBJECTS.social
  const unit = units.find((item) => item.id === 'his-10')
  const problems = []
  await open('portal')
  await open(meta.screens.unit, { unitId: unit.id })
  await page.click('[data-subject-unit-write-quiz]')
  await page.waitForSelector('[data-subject-quiz-write-input]')
  assert.equal(await page.getAttribute('[data-subject-quiz-mode="write"]', 'aria-pressed'), 'true', '書いて答える形で始まる')
  problems.push(...await overflow('語句を書くテスト'))

  const current = async () => {
    // 語句テストの問題の id は語句の id と同じ。
    const id = await page.getAttribute('[data-subject-quiz-question]', 'data-subject-quiz-question')
    return terms.find((item) => item.id === id) ?? null
  }
  // 1問目：正しく書く → 正解。
  let term = await current()
  assert.ok(term, '語句テストの問題が語句に結び付く')
  await page.fill('[data-subject-quiz-write-input]', term.term)
  await page.click('[data-subject-quiz-write-check]')
  await page.waitForSelector('[data-subject-quiz-write-meaning]')
  assert.equal(await page.locator('text=正解！').count(), 1, `${term.term}: 正解になる`)
  problems.push(...await overflow('書いて正解'))
  await page.getByRole('button', { name: /次の問題へ/ }).last().click()
  await settle()

  // 2問目：まちがえて書く → あなたの答えを出し、正解と見比べる。
  term = await current()
  await page.fill('[data-subject-quiz-write-input]', 'まちがえた答え')
  await page.click('[data-subject-quiz-write-check]')
  await page.waitForSelector('[data-subject-quiz-write-yours]')
  assert.match(await page.innerText('[data-subject-quiz-write-yours]'), /あなたの答え：まちがえた答え/)
  problems.push(...await overflow('書いて不正解'))
  await page.getByRole('button', { name: /次の問題へ/ }).last().click()
  await settle()

  // 3問目：わからない。
  await page.click('[data-subject-quiz-write-unknown]')
  await page.waitForSelector('[data-subject-quiz-write-meaning]')
  assert.equal(await page.locator('text=答えを確認しよう').count(), 1)
  assert.deepEqual(problems, [])
})

// 画面に出る数の食い違いを止めるテスト（2026-12-16 依頼 number-display-audit）。
// 発端：「10分野の『まだ』などの数が、英検級カードの合計と合わない」。
// 1) 数を出す箇所を道具（scripts/checks/number-displays.mjs）で全部拾い、台帳に1か所ずつ判定がある。
// 2) 同じ項目の集まりを数える画面どうし（入口カード・教材の記録・一覧を確認）が、同じ記録から同じ数を出す。
// 3) 親の数（級・教材・全体）が子（分野・単元・章）の合計と一致する（子が親を重なりも抜けもなく分ける）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { numberDisplaySites } from '../scripts/checks/number-displays.mjs'
import { NUMBER_DISPLAY_RECORD_SEEDS, seededLearningState } from './number-displays-seed.mjs'
import { ALL_WORDS, VOCAB_FIELD_GROUPS, wordsByField, wordsByLevel } from '../src/data/vocab.js'
import { LEVELS } from '../src/data/levels.js'
import { LEARNING_FIELD_TOC } from '../src/data/decks.js'
import { summarizeVocabularySrsItems } from '../src/lib/vocabScheduler.js'
import { summarizeSrsItems } from '../src/lib/contentProgress.js'
import { vocabularyCatalogRows, vocabularyCatalogStatusCounts } from '../src/lib/vocabCatalog.js'
import { learningContentCatalogRows } from '../src/lib/learningContentCatalog.js'
import { LEARNING_CONTENTS, buildLearningContentProgress } from '../src/lib/learningContentProgress.js'
import { contentReviewSummary } from '../src/lib/contentReview.js'
import { overallProgress, wordProgress, levelProgress } from '../src/lib/session.js'
import { isDue, todayIndex } from '../src/store/useStore.js'
import { hasReviewEvidence } from '../src/lib/contentProgress.js'
import { notebookLearningSummary } from '../src/lib/learningNotebookCatalog.js'
import { analyzeLearning } from '../src/lib/learningAnalytics.js'
import { etymologyProgress } from '../src/lib/etymologyProgress.js'
import { ETYMOLOGY_PACKS } from '../src/data/vocab.js'
import { NUMBER_DISPLAY_PARTITIONS } from './number-displays-partitions.mjs'

const LEDGER = JSON.parse(readFileSync(new URL('../docs/audits/number-displays.json', import.meta.url), 'utf8'))
const NOW = Date.UTC(2026, 11, 16, 3)

const add = (target, counts) => {
  for (const [key, value] of Object.entries(counts)) target[key] = (target[key] ?? 0) + value
  return target
}
const sumOf = (lists, summarize) => {
  const learning = {}
  const quiz = {}
  for (const list of lists) {
    const status = summarize(list)
    add(learning, status.learning)
    add(quiz, status.quiz)
  }
  return { learning, quiz }
}
const catalogCounts = (rows) => {
  const learning = { learned: 0, reviewing: 0, unlearned: 0 }
  const quiz = { correct: 0, incorrect: 0, unanswered: 0 }
  for (const row of rows) {
    learning[row.memoryStatus] += 1
    quiz[row.testStatus] += 1
  }
  return { learning, quiz }
}

test('数を出す箇所は全部、台帳に判定がある（拾った箇所と台帳が1対1）', () => {
  const sites = numberDisplaySites()
  const byId = new Map(LEDGER.sites.map((site) => [site.id, site]))
  const missing = sites.filter((site) => !byId.has(site.id))
  assert.deepEqual(missing.map((site) => `${site.file}:${site.line} ${site.text}`), [], '台帳に無い箇所（node scripts/checks/number-displays-ledger.mjs で足して読む）')
  const current = new Set(sites.map((site) => site.id))
  const stale = LEDGER.sites.filter((site) => !current.has(site.id))
  assert.deepEqual(stale.map((site) => site.id), [], '今は無い箇所が台帳に残っている')
  for (const site of LEDGER.sites) {
    assert.ok(LEDGER.kinds[site.kind], `${site.file}:${site.line} の種類 ${site.kind} が kinds に無い`)
    assert.ok(['ok', 'fixed'].includes(site.verdict), `${site.file}:${site.line} の判定がない`)
  }
})

for (const seed of NUMBER_DISPLAY_RECORD_SEEDS) {
  test(`英単語：級カードの合計・10分野カードの合計・級の中の10分野・全体・一覧が同じ数（記録：${seed.label}）`, () => {
    const { srs } = seededLearningState(seed)
    const card = (words) => summarizeVocabularySrsItems(words, srs, { now: NOW })
    const all = card(ALL_WORDS)
    const levels = sumOf(LEVELS.map((level) => wordsByLevel(level.id)), card)
    const fields = sumOf(VOCAB_FIELD_GROUPS.map((group) => wordsByField(group.id)), card)
    assert.deepEqual(levels, { learning: all.learning, quiz: all.quiz }, '英検級カードの合計が全体と違う')
    assert.deepEqual(fields, { learning: all.learning, quiz: all.quiz }, '10分野カードの合計が全体と違う')
    for (const toc of LEARNING_FIELD_TOC) {
      const level = card(wordsByLevel(toc.level.id))
      assert.deepEqual(sumOf(toc.chapters.map((chapter) => chapter.wordIds), card), { learning: level.learning, quiz: level.quiz }, `英検${toc.level.label}の10分野の合計が級カードと違う`)
    }
    // 一覧を確認の件数の行（覚えた・まだ・学習前、正解・不正解・テスト前）。
    const lists = [ALL_WORDS, ...LEVELS.map((level) => wordsByLevel(level.id)), ...VOCAB_FIELD_GROUPS.map((group) => wordsByField(group.id))]
    for (const words of lists) {
      const rows = vocabularyCatalogRows(words, srs, { now: NOW })
      const status = card(words)
      assert.deepEqual(vocabularyCatalogStatusCounts(rows, 'memory').counts, status.learning, '一覧の学習の内訳がカードと違う')
      assert.deepEqual(vocabularyCatalogStatusCounts(rows, 'test').counts, status.quiz, '一覧のテストの内訳がカードと違う')
    }
    // 記録の画面（暗記・テストの記録）と、復習の数。
    const vocab = buildLearningContentProgress({ srs }).find((content) => content.id === 'vocab')
    assert.deepEqual(vocab.progress.learning, all.learning, '記録の画面の英単語の内訳が違う')
    assert.deepEqual(vocab.progress.quiz, all.quiz)
    const overall = overallProgress(srs)
    const levelDue = LEVELS.reduce((count, level) => count + levelProgress(level.id, srs).due, 0)
    const fieldDue = VOCAB_FIELD_GROUPS.reduce((count, group) => count + wordProgress(wordsByField(group.id), srs).due, 0)
    assert.equal(levelDue, overall.due, '級カードの「復習が必要」の合計が今日の復習と違う')
    assert.equal(fieldDue, overall.due, '10分野カードの「復習が必要」の合計が今日の復習と違う')
    assert.equal(vocab.due, overall.due, '記録の画面の今日の復習が単語画面と違う')
  })

  test(`全教材：入口カード・記録の画面・一覧を確認が同じ記録から同じ数（記録：${seed.label}）`, () => {
    const state = seededLearningState(seed)
    const progress = buildLearningContentProgress(state)
    for (const content of LEARNING_CONTENTS) {
      if (content.kind !== 'srs') continue
      const rows = learningContentCatalogRows(content, state, { now: NOW })
      const listed = catalogCounts(rows)
      const shown = progress.find((item) => item.id === content.id).progress
      const card = content.id === 'vocab'
        ? summarizeVocabularySrsItems(content.items, state[content.store], { now: NOW })
        : summarizeSrsItems(content.items, state[content.store])
      assert.deepEqual(listed.learning, card.learning, `${content.label}：一覧の学習の内訳が入口カードと違う`)
      assert.deepEqual(shown.learning, card.learning, `${content.label}：記録の画面の学習の内訳が入口カードと違う`)
      // テストを問題ごとに数える教材（古典文法・古典常識・国語の語彙）は、一覧は項目ごとなので比べない。
      if (!content.quizItems && !content.questions) {
        assert.deepEqual(listed.quiz, card.quiz, `${content.label}：一覧のテストの内訳が入口カードと違う`)
      }
      if (content.id !== 'vocab') {
        // 教材のトップの「今日の学習」（contentReviewSummary）・カードの「復習が必要」（isDue）・記録の画面（due <= 今日）が同じ数。
        const day = todayIndex()
        const srs = state[content.store] ?? {}
        const review = contentReviewSummary(content.items, srs, day)
        const cardDue = content.items.filter((item) => srs[item.id] && isDue(srs[item.id], day)).length
        assert.equal(progress.find((item) => item.id === content.id).due, review.dueItems.length, `${content.label}：記録の画面の今日の復習が教材の「今日の学習」と違う`)
        assert.equal(cardDue, review.dueItems.length, `${content.label}：カードの「復習が必要」が教材の「今日の学習」と違う`)
      }
    }
  })
}

test('親の数を子で分ける画面は、子が親を重なりも抜けもなく分ける', () => {
  for (const partition of NUMBER_DISPLAY_PARTITIONS) {
    const parentIds = partition.parent().map((item) => (typeof item === 'string' ? item : item.id))
    const childIds = partition.children().flatMap((list) => list.map((item) => (typeof item === 'string' ? item : item.id)))
    const parent = new Set(parentIds)
    const seen = new Map()
    for (const id of childIds) seen.set(id, (seen.get(id) ?? 0) + 1)
    const duplicated = [...seen].filter(([, count]) => count > 1).map(([id]) => id)
    const missing = [...parent].filter((id) => !seen.has(id))
    const extra = [...seen.keys()].filter((id) => !parent.has(id))
    assert.deepEqual({ duplicated: duplicated.slice(0, 5), missing: missing.slice(0, 5), extra: extra.slice(0, 5) }, { duplicated: [], missing: [], extra: [] }, `${partition.screen}：${partition.label}`)
  }
})

for (const seed of NUMBER_DISPLAY_RECORD_SEEDS) {
  test(`記録・単語帳・学習分析・語源の数が、教材の画面と同じ数え方（記録：${seed.label}）`, () => {
    const state = seededLearningState(seed)
    const day = todayIndex()
    // 単語帳の画面（MyList）の教材ごとの「N項目・今日の復習 N」。
    const notebook = notebookLearningSummary(state, day)
    const vocabStudied = ALL_WORDS.filter((word) => state.srs[word.id] && hasReviewEvidence(state.srs[word.id])).length
    assert.equal(notebook.domains.vocab.studied, vocabStudied, '単語帳の画面の英単語の項目数が、学習の痕跡のある語の数と違う')
    assert.equal(notebook.domains.vocab.due, overallProgress(state.srs).due, '単語帳の画面の英単語の今日の復習が単語画面と違う')
    // 学習分析の「記録のある項目」は、学習の痕跡のある記録だけ。
    const stores = LEARNING_CONTENTS.filter((content) => content.kind === 'srs').map((content) => content.store)
    const uniqueStores = [...new Set(stores)].map((store) => state[store])
    const evidence = uniqueStores.flatMap((store) => Object.values(store ?? {})).filter((entry) => hasReviewEvidence(entry)).length
    assert.equal(analyzeLearning({ srsStores: uniqueStores }).learnedItems, evidence, '学習分析の記録のある項目が、学習の痕跡のある記録の数と違う')
    // 語源の画面：入口カードの棒と「進み具合」の棒は同じ数（同じ「学習済・復習中・未学習」の名前で出す）。
    const card = summarizeSrsItems(ETYMOLOGY_PACKS, state.etymologySrs)
    const progress = etymologyProgress(ETYMOLOGY_PACKS, state.etymologySrs)
    assert.equal(progress.started + progress.unstarted, ETYMOLOGY_PACKS.length)
    assert.equal(progress.unstarted, ETYMOLOGY_PACKS.filter((pack) => !hasReviewEvidence(state.etymologySrs[pack.id])).length, '語源の未着手が、学習の痕跡のないカードの数と違う')
    assert.ok(card.learning.learned + card.learning.reviewing <= progress.started, '語源の取り組みが、学習済と復習中の合計より少ない')
  })
}

test('語源の画面の「進み具合」の棒は、入口カードと同じ数（cardStatus.learning）を出す', () => {
  const source = readFileSync(new URL('../src/screens/Roots.jsx', import.meta.url), 'utf8')
  assert.match(source, /counts=\{cardStatus\.learning\}/)
  assert.doesNotMatch(source, /learned: progress\.mastered/)
})

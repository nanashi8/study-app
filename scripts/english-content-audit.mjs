#!/usr/bin/env node

// 英語アプリの全問題を、画面に実際に出る形まで含めて検査する品質ゲート。
// 件数を固定値で決め打ちせず、現行データから毎回導出する。

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  ALL_WORDS,
  homographsFor,
  pickDistractors,
} from '../src/data/vocab.js'
import { quizMeaning, quizMeaningKey } from '../src/data/compact.js'
import {
  GRAMMAR,
  samePatternExamplesFor,
} from '../src/data/grammar.js'
import {
  grammarQuestionNeedsMeaningCue,
  grammarRuleExplanationFor,
} from '../src/lib/grammarQuestionExplanations.js'
import { grammarChoiceNoteFor } from '../src/lib/grammarChoiceNotes.js'
import { GRAMMAR_REFERENCE_UNITS } from '../src/data/grammar-reference/index.js'
import { PHRASES } from '../src/data/phrases.js'
import {
  SYNTAX_FAMILY_GUIDES,
  syntaxFamilyFor,
} from '../src/data/syntax-families.js'
import { pickPhraseDistractors } from '../src/lib/session.js'
import { PASSAGES } from '../src/data/passages.js'
import { getReadingQuestions } from '../src/data/reading-questions.js'
import {
  DICTATION_ITEMS,
  DICTATION_PROFILES,
} from '../src/data/dictation.js'
import {
  LISTENING_ITEMS,
  LISTENING_PROFILES,
} from '../src/data/listening.js'
import {
  WRITING_EXERCISES,
  WRITING_GRAMMAR_BY_ID,
  WRITING_LEVEL_PROFILES,
} from '../src/data/writing.js'
import { writingSegmentText, writingThemeSteps, writingWordCountOf } from '../src/lib/writingBranch.js'
import {
  DIAGNOSTIC_QUESTIONS,
  DIAGNOSTIC_READING_BANK,
} from '../src/data/diagnostic.js'
import { buildDiagnosticQuestions } from '../src/lib/diagnosticQuestions.js'
import { stop } from './stop.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const LEVEL_ORDER = ['5', '4', '3', 'pre2', '2', 'pre1', '1']
const READING_LEVEL_ORDER = ['5', '4', '3', 'pre2', 'pre2plus', '2', 'pre1', '1']
const errors = []

const text = (value) => typeof value === 'string' && value.trim().length > 0
const hasEnglish = (value) => /[A-Za-z]/.test(value ?? '')
const hasJapanese = (value) => /[\u3040-\u30ff\u3400-\u9fff]/.test(value ?? '')
const wordCount = (value) =>
  (value?.match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) ?? []).length
const average = (values) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
const round = (value) => Math.round(value * 10) / 10

function assert(condition, message) {
  if (!condition) errors.push(message)
}

function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function seededRandom(seed) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

// 語義の包含判定。表記ゆれを潰し、2文字以上の重なりだけを見る。
const overlapText = (value) => String(value ?? '')
  .normalize('NFKC')
  .replace(/[〜~\s（）()・]/g, '')
const allSenseText = (item) => overlapText(
  [item.meaning, ...(item.otherSenses ?? []).map((sense) => sense.meaning)].join(''),
)
// 画面に出るのは英単語のつづりなので、正解側は同じつづりの別の語の意味もまとめて見る。
const spellingSenseText = (item) => overlapText(
  [item, ...homographsFor(item)]
    .flatMap((entry) => [entry.meaning, ...(entry.otherSenses ?? []).map((sense) => sense.meaning)])
    .join(''),
)
const meaningContains = (outer, inner, senseTextFor = allSenseText) => {
  const needle = overlapText(quizMeaning(inner))
  return needle.length >= 2 && senseTextFor(outer).includes(needle)
}

function rngFor(id, seed) {
  return seededRandom(hashString(`${seed}:${id}`))
}

function countsByLevel(items, order) {
  return Object.fromEntries(
    order
      .map((level) => [level, items.filter((item) => item.level === level).length])
      .filter(([, count]) => count > 0),
  )
}

function averageWordsByLevel(items, order, englishFor) {
  return Object.fromEntries(
    order.map((level) => {
      const values = items
        .filter((item) => item.level === level)
        .map((item) => wordCount(englishFor(item)))
      return [level, round(average(values))]
    }),
  )
}

function averageLettersByLevel(items, order, englishFor) {
  return Object.fromEntries(
    order.map((level) => {
      const values = items
        .filter((item) => item.level === level)
        .map((item) => (englishFor(item).match(/[A-Za-z]/g) ?? []).length)
      return [level, round(average(values))]
    }),
  )
}

function assertIncreasing(label, valuesByLevel, order) {
  for (let index = 1; index < order.length; index += 1) {
    const lower = order[index - 1]
    const upper = order[index]
    const lowerValue = valuesByLevel[lower]
    const upperValue = valuesByLevel[upper]
    assert(
      Number.isFinite(lowerValue) &&
        Number.isFinite(upperValue) &&
        upperValue > lowerValue,
      `${label}: ${upper}級の平均負荷 ${upperValue} が下位 ${lower}級 ${lowerValue} 以下`,
    )
  }
}

// ── 問題バンクの全件と、英文・和訳・解説 ─────────────────────────────

for (const word of ALL_WORDS) {
  const at = `語彙 ${word.id}`
  assert(text(word.id) && text(word.word), `${at}: id/word 不足`)
  assert(text(word.meaning) && text(word.meanings?.[0]), `${at}: 語義不足`)
  assert(hasEnglish(word.example?.en), `${at}: 英語例文不足`)
  assert(text(word.example?.ja), `${at}: 例文和訳不足`)
  assert(
    text(word.etymology?.note) || (word.etymology?.parts?.length ?? 0) > 0,
    `${at}: 誤答後の覚え方となる語源説明不足`,
  )
  assert(hasJapanese(word.etymology?.note), `${at}: 語源説明に日本語不足`)
}

let vocabSameLevelChoiceSets = 0
let vocabSameFieldChoiceSets = 0
for (const word of ALL_WORDS) {
  for (const seed of [17, 101, 20260729]) {
    const distractors = pickDistractors(word, 2, rngFor(word.id, seed))
    const choices = [word, ...distractors]
    assert(distractors.length === 2, `語彙 ${word.id}: 誤答選択肢を2件作れない`)
    assert(
      new Set(choices.map(quizMeaningKey)).size === choices.length,
      `語彙 ${word.id}: 画面表示上の語義が重複`,
    )
    assert(
      distractors.every((candidate) => candidate.pos === word.pos),
      `語彙 ${word.id}: 品詞だけで判別できる誤答を生成`,
    )
    // 誤答の意味が正解の意味の中にそのまま入っていると、どちらを選んでも正しくなる。
    // pickDistractors 側でも弾いているが、判定をここへ独立に書いて二重に守る。
    for (const candidate of distractors) {
      assert(
        !meaningContains(word, candidate, spellingSenseText) && !meaningContains(candidate, word),
        `語彙 ${word.id}: 誤答 ${candidate.word}「${quizMeaning(candidate)}」が正解の意味に含まれる`,
      )
      assert(
        candidate.word.toLowerCase() !== word.word.toLowerCase(),
        `語彙 ${word.id}: 誤答 ${candidate.id} が正解と同じつづり`,
      )
    }
    if (seed === 17) {
      if (distractors.every((candidate) => candidate.level === word.level)) {
        vocabSameLevelChoiceSets += 1
      }
      if (distractors.every((candidate) => candidate.field === word.field)) {
        vocabSameFieldChoiceSets += 1
      }
    }
  }
  const diagnosticDistractors = pickDistractors(word, 2, rngFor(word.id, 314159))
  assert(
    diagnosticDistractors.length === 2,
    `語彙 ${word.id}: 診断用の誤答選択肢を2件作れない`,
  )
  assert(
    diagnosticDistractors.every((candidate) => candidate.pos === word.pos),
    `語彙 ${word.id}: 診断で品詞だけから判別できる誤答を生成`,
  )
  assert(
    new Set([word, ...diagnosticDistractors].map(quizMeaningKey)).size === 3,
    `語彙 ${word.id}: 診断の画面表示上の語義が重複`,
  )
}

let grammarChoiceReasonCount = 0
let grammarCorrectChoiceReasonCount = 0
let grammarMeaningCueCount = 0
let grammarFormOnlyCount = 0
for (const item of GRAMMAR) {
  const at = `文法 ${item.id}`
  assert(hasEnglish(item.q), `${at}: 問題英文不足`)
  assert(item.choices?.length === 4, `${at}: 4択ではない`)
  assert(new Set(item.choices).size === 4, `${at}: 選択肢重複`)
  assert(item.choices?.includes(item.answer), `${at}: 正答が選択肢にない`)
  assert(hasEnglish(item.sentence?.en), `${at}: 完成英文不足`)
  assert(hasJapanese(item.sentence?.ja), `${at}: 完成文の和訳不足`)
  assert(text(item.explain), `${at}: 正答根拠の解説不足`)
  assert(hasJapanese(grammarRuleExplanationFor(item)), `${at}: 規則の解説不足`)
  if (grammarQuestionNeedsMeaningCue(item)) grammarMeaningCueCount += 1
  else grammarFormOnlyCount += 1
  const examples = samePatternExamplesFor(item, 2)
  assert(examples.length === 2, `${at}: 同じ形の比較例が2文未満`)
  assert(
    examples.every((example) => hasEnglish(example.en) && hasJapanese(example.ja)),
    `${at}: 同じ形の例に英文/和訳不足`,
  )
  for (const choice of item.choices) {
    assert(hasJapanese(grammarChoiceNoteFor(item, choice)), `${at}: 選択肢「${choice}」の解説不足`)
    grammarChoiceReasonCount += 1
    if (choice === item.answer) grammarCorrectChoiceReasonCount += 1
  }
}

for (const item of PHRASES) {
  const at = `熟語・構文 ${item.id}`
  assert(hasEnglish(item.phrase), `${at}: 見出し英文不足`)
  assert(text(item.meaning) && text(item.meanings?.[0]), `${at}: 語義不足`)
  assert(hasEnglish(item.example?.en), `${at}: 英語例文不足`)
  assert(hasJapanese(item.example?.ja), `${at}: 例文和訳不足`)
  assert(text(item.origin) && text(item.note), `${at}: 成り立ち/使い方の解説不足`)
  if (item.kind === 'syntax') {
    const guide = syntaxFamilyFor(item)
    assert(guide, `${at}: 同じ仲間を比較する解説が未分類`)
    assert(
      (guide?.patterns?.length ?? 0) >= 2 &&
      hasJapanese(guide?.summary) &&
      hasJapanese(guide?.decision) &&
      hasJapanese(guide?.examTip),
      `${at}: 構文ファミリーの比較・見分け方・入試解説が不足`,
    )
  }
}
assert(
  new Set(PHRASES.filter((item) => item.kind === 'syntax').map((item) => syntaxFamilyFor(item)?.id)).size ===
    SYNTAX_FAMILY_GUIDES.length,
  '構文: 350件すべての構文ファミリーが学習画面で使われていない',
)

let phraseSameLevelChoiceSets = 0
for (const item of PHRASES) {
  for (const seed of [17, 101, 20260729]) {
    const distractors = pickPhraseDistractors(item, 2, rngFor(item.id, seed))
    const choices = [item, ...distractors]
    assert(distractors.length === 2, `熟語・構文 ${item.id}: 誤答選択肢を2件作れない`)
    assert(
      new Set(choices.map(quizMeaningKey)).size === choices.length,
      `熟語・構文 ${item.id}: 画面表示上の語義が重複`,
    )
    assert(
      distractors.every((candidate) => candidate.kind === item.kind),
      `熟語・構文 ${item.id}: 種別だけで判別できる誤答を生成`,
    )
    for (const candidate of distractors) {
      assert(
        !meaningContains(item, candidate) && !meaningContains(candidate, item),
        `熟語・構文 ${item.id}: 誤答 ${candidate.phrase}「${quizMeaning(candidate)}」が正解の意味に含まれる`,
      )
    }
    if (
      seed === 17 &&
      distractors.every((candidate) => candidate.level === item.level)
    ) {
      phraseSameLevelChoiceSets += 1
    }
  }
  const diagnosticDistractors = pickPhraseDistractors(
    item,
    3,
    rngFor(item.id, 314159),
  )
  assert(
    diagnosticDistractors.length === 3,
    `熟語・構文 ${item.id}: 診断用の誤答選択肢を3件作れない`,
  )
  assert(
    diagnosticDistractors.every((candidate) => candidate.kind === item.kind),
    `熟語・構文 ${item.id}: 診断で種別だけから判別できる誤答を生成`,
  )
  assert(
    new Set([item, ...diagnosticDistractors].map(quizMeaningKey)).size === 4,
    `熟語・構文 ${item.id}: 診断の画面表示上の語義が重複`,
  )
}

const readingQuestions = []
for (const passage of PASSAGES) {
  passage.sentences.forEach((sentence, index) => {
    assert(hasEnglish(sentence.en), `長文 ${passage.id} 第${index + 1}文: 英文不足`)
    assert(hasJapanese(sentence.ja), `長文 ${passage.id} 第${index + 1}文: 和訳不足`)
  })
  getReadingQuestions(passage.id).forEach((question, index) => {
    const at = `長文 ${passage.id} 問${index + 1}`
    readingQuestions.push({ ...question, id: `${passage.id}#${index + 1}`, level: passage.level })
    assert(hasEnglish(question.q), `${at}: 設問英文不足`)
    assert(question.choices?.length >= 3, `${at}: 選択肢不足`)
    assert(new Set(question.choices).size === question.choices.length, `${at}: 選択肢重複`)
    assert(question.choices?.includes(question.answer), `${at}: 正答が選択肢にない`)
    assert(hasJapanese(question.explain), `${at}: 日本語の根拠解説不足`)
  })
}

for (const item of LISTENING_ITEMS) {
  const at = `リスニング ${item.id}`
  assert(item.audio.every((segment) => hasEnglish(segment.text)), `${at}: 放送英文不足`)
  assert(hasEnglish(item.question), `${at}: 設問英文不足`)
  assert(hasJapanese(item.questionJa), `${at}: 設問和訳不足`)
  assert(hasJapanese(item.explain), `${at}: 日本語の聞き取り根拠不足`)
  assert(item.choices.every((choice) => hasEnglish(choice.text)), `${at}: 選択肢英文不足`)
  assert(new Set(item.choices.map((choice) => choice.text)).size === item.choices.length, `${at}: 選択肢重複`)
  assert(item.choices.some((choice) => choice.id === item.answer), `${at}: 正答が選択肢にない`)
}

for (const item of DICTATION_ITEMS) {
  const at = `ディクテーション ${item.id}`
  assert(hasEnglish(item.text), `${at}: 英文不足`)
  assert(hasJapanese(item.ja), `${at}: 和訳不足`)
  assert(text(item.focus), `${at}: 聞き取り・文法解説の焦点不足`)
}

// テーマ別英作文は、内容（option）× 書き出し・表現（expr）ごとの区切りの文（2026-12-12 から）。
const writingOptions = []
for (const exercise of WRITING_EXERCISES) {
  for (const step of writingThemeSteps(exercise)) {
    const { option, expr, seg } = step
    const at = `英作文 ${step.id}`
    writingOptions.push({ ...option, seg, id: at, level: exercise.level })
    assert(hasEnglish(writingSegmentText(seg)), `${at}: 英文不足`)
    assert(hasJapanese(option.ja), `${at}: 和訳不足`)
    assert(hasJapanese(option.tip), `${at}: 語順・文法解説不足`)
    assert(hasJapanese(expr.note), `${at}: 書き出しの説明不足`)
    for (const grammarId of [expr.grammarId, option.grammarId].filter(Boolean)) {
      const grammar = WRITING_GRAMMAR_BY_ID[grammarId]
      assert(grammar, `${at}: 文法カード ${grammarId} がない`)
      assert(
        !grammar ||
          (
            text(grammar.explanation) &&
            hasEnglish(grammar.example?.en) &&
            hasJapanese(grammar.example?.ja)
          ),
        `${at}: 文法カードの解説または英文/和訳不足`,
      )
    }
  }
}

for (const item of DIAGNOSTIC_QUESTIONS) {
  const at = `診断基準 ${item.id}`
  assert(item.choices?.length === 4, `${at}: 4択ではない`)
  assert(new Set(item.choices).size === 4, `${at}: 選択肢重複`)
  assert(item.choices?.includes(item.answer), `${at}: 正答が選択肢にない`)
  assert(text(item.explain), `${at}: 解説不足`)
  assert(
    item.skill === 'reading'
      ? hasJapanese(item.passageJa)
      : hasEnglish(item.review?.en) && hasJapanese(item.review?.ja),
    `${at}: 答え合わせ用の英文/和訳不足`,
  )
}

for (const item of DIAGNOSTIC_READING_BANK) {
  const at = `診断読解 ${item.id}`
  assert(hasEnglish(item.passage), `${at}: 本文不足`)
  assert(hasJapanese(item.passageJa), `${at}: 本文和訳不足`)
  assert(hasJapanese(item.explain), `${at}: 根拠解説不足`)
  assert(item.choices.includes(item.answer), `${at}: 正答が選択肢にない`)
}

const diagnosticForms = [1, 2, 3].flatMap((attemptNumber) =>
  buildDiagnosticQuestions({ attemptNumber, seed: 0x1a2b3c4d }))
for (const item of diagnosticForms) {
  const at = `生成診断 ${item.id}`
  // 出題は「3択＋わからない」。教材データは4択のままで、組み立て時に絞る。
  assert(item.choices?.length === 3, `${at}: 3択ではない`)
  assert(new Set(item.choices).size === 3, `${at}: 選択肢重複`)
  assert(item.choices?.includes(item.answer), `${at}: 正答が選択肢にない`)
  assert(text(item.explain), `${at}: 解説不足`)
  assert(
    item.skill === 'reading'
      ? hasJapanese(item.passageJa)
      : hasEnglish(item.review?.en) && text(item.review?.ja),
    `${at}: 答え合わせ用の英文/和訳不足`,
  )
  if (item.skill === 'usage') {
    const source = PHRASES.find((phrase) => `phrase:${phrase.id}` === item.sourceId)
    assert(source, `${at}: 元の熟語・構文が見つからない`)
    assert(
      !source || item.choices.every((choice) =>
        choice === item.answer ||
        PHRASES.some((phrase) =>
          phrase.kind === source.kind && phrase.meaning === choice)),
      `${at}: 熟語と完成文型を混ぜた誤答がある`,
    )
  }
}

// ── 難易度の段階性 ───────────────────────────────────────────────────

const vocabDifficulty = averageLettersByLevel(
  ALL_WORDS,
  LEVEL_ORDER,
  (item) => item.word,
)
const grammarDifficulty = averageWordsByLevel(
  GRAMMAR,
  LEVEL_ORDER,
  (item) => item.sentence.en,
)
// 熟語・構文の難しさは、熟語を作る語のいちばん高い級（構文は例文の語）の平均で見る。
// 例文の長さは、1級・準1級の熟語・構文を1件ずつ読み直して長い構文の例文を2級へ移したあと
// （2026-12-06、requests/2026-12-06-phrase-exam-levels.json）、級の難しさの目安にならなくなった。
const WORD_LEVEL_RANK = Object.fromEntries(LEVEL_ORDER.map((level, index) => [level, index + 1]))
const lowestWordRank = new Map()
for (const word of ALL_WORDS) {
  const key = word.word.toLowerCase()
  const rank = WORD_LEVEL_RANK[word.level]
  if (rank && (!lowestWordRank.has(key) || rank < lowestWordRank.get(key))) lowestWordRank.set(key, rank)
}
const phraseWordRank = (item) => {
  const words = (item.kind === 'syntax' ? item.example.en : item.phrase).toLowerCase().match(/[a-z]+/g) ?? []
  return Math.max(0, ...words.map((word) => lowestWordRank.get(word) ?? 0))
}
const phraseDifficulty = Object.fromEntries(
  LEVEL_ORDER.map((level) => [level, round(average(PHRASES.filter((item) => item.level === level).map(phraseWordRank)))]),
)
const readingDifficulty = averageWordsByLevel(
  PASSAGES,
  READING_LEVEL_ORDER,
  (item) => item.sentences.map((sentence) => sentence.en).join(' '),
)
const listeningDifficulty = averageWordsByLevel(
  LISTENING_ITEMS,
  READING_LEVEL_ORDER,
  (item) => item.audio.map((segment) => segment.text).join(' '),
)
const dictationDifficulty = averageWordsByLevel(
  DICTATION_ITEMS,
  LEVEL_ORDER,
  (item) => item.text,
)
const diagnosticDifficulty = averageWordsByLevel(
  DIAGNOSTIC_READING_BANK,
  LEVEL_ORDER,
  (item) => item.passage,
)
// 英作文の難しさは、級ごとの課題の語数の条件（上限）の平均で見る。高校入試の正答例は20語台で
// 3級でも4級より短いことがあるため、入試が求める長さで比べる。模範解答は級の範囲に収まること、
// どの経路も課題の語数の条件に収まることは tests/writing-theme-exam.test.mjs が全経路で確かめる。
const writingDifficulty = Object.fromEntries(
  LEVEL_ORDER.map((level) => {
    const exercises = WRITING_EXERCISES.filter((exercise) => exercise.level === level)
    const [minimum, maximum] = WRITING_LEVEL_PROFILES[level].wordRange
    for (const exercise of exercises) {
      for (const model of exercise.models) {
        const count = writingWordCountOf(model)
        assert(count >= minimum && count <= maximum, `英作文 ${exercise.id}: 模範解答${count}語が級の範囲${minimum}〜${maximum}語外`)
      }
    }
    return [level, round(average(exercises.map((exercise) => exercise.wordRange[1])))]
  }),
)

assertIncreasing('英文法', grammarDifficulty, LEVEL_ORDER)
assertIncreasing('熟語・構文', phraseDifficulty, LEVEL_ORDER)
assertIncreasing('長文', readingDifficulty, READING_LEVEL_ORDER)
assertIncreasing('リスニング', listeningDifficulty, READING_LEVEL_ORDER)
assertIncreasing('ディクテーション', dictationDifficulty, LEVEL_ORDER)
assertIncreasing('英作文', writingDifficulty, LEVEL_ORDER)
assertIncreasing('診断読解', diagnosticDifficulty, LEVEL_ORDER)
const basicVocabDifficulty = average(LEVEL_ORDER.slice(0, 3).map((level) => vocabDifficulty[level]))
const intermediateVocabDifficulty = average(LEVEL_ORDER.slice(3, 5).map((level) => vocabDifficulty[level]))
const advancedVocabDifficulty = average(LEVEL_ORDER.slice(5).map((level) => vocabDifficulty[level]))
assert(
  basicVocabDifficulty < intermediateVocabDifficulty &&
    intermediateVocabDifficulty < advancedVocabDifficulty,
  `語彙: 見出し語の平均長が基礎→中級→上級で段階化されていない`,
)

for (const level of LEVEL_ORDER) {
  assert(
    ALL_WORDS.some((item) => item.level === level),
    `語彙: ${level}級の問題がない`,
  )
  assert(DICTATION_PROFILES[level], `ディクテーション: ${level}級の難易度設計がない`)
  assert(LISTENING_PROFILES[level], `リスニング: ${level}級の難易度設計がない`)
}
assert(
  LISTENING_PROFILES.pre2plus,
  'リスニング: 準2級プラスの難易度設計がない',
)

// ── 習熟導線 ─────────────────────────────────────────────────────────

const sourceChecks = [
  ['VocabQuiz.jsx', [/\breview\(/, /UnknownChoiceButton/, /<EtymologyBlock word=\{word\}[^>]*\/>/, /<ChoiceExplanations/]],
  ['GrammarQuiz.jsx', [/\breview\(/, /UnknownChoiceButton/, /grammarRuleExplanationFor\(item\)/, /patternExamples/]],
  ['PhraseQuiz.jsx', [/\breview\(/, /UnknownChoiceButton/, /<ChoiceExplanations/, /\{item\.origin\}/, /SyntaxFamilyGuide/]],
  // 熟語・構文のカードは、暗記と辞書・一覧の詳細で同じ部品（components/PhraseStudyCard.jsx）を使う
  // （requests/2026-11-10-detail-uses-study-card.json）。ファミリー解説・同形比較・ポイントはカードの部品が出す。
  ['components/PhraseStudyCard.jsx', [/<SyntaxFamilyGuide item=\{item\}/, /<IdiomFormGuide item=\{item\}/, /この文のポイント/]],
  ['PhraseStudy.jsx', [/<PhraseStudyCard\b/, /item=\{item\}/]],
  // 熟語・構文の一覧・英和辞書の詳細は、共有のシート（components/PhraseDetailSheet.jsx）で暗記と同じカードを出す。
  ['Phrases.jsx', [/<PhraseDetailSheet/, /syntaxFamilySearchText/, /data-syntax-family-filter/]],
  ['components/PhraseDetailSheet.jsx', [/<PhraseStudyCard\b/, /item=\{phrase\}/]],
  ['VocabSearch.jsx', [/<PhraseDetailSheet\b/, /phrase=\{phraseDetail\}/]],
  ['ListeningQuiz.jsx', [/\breview\(/, /UnknownChoiceButton/, /item\.questionJa/, /listeningChoiceNoteFor/]],
  ['DictationPlay.jsx', [/\breview\(/, /positionResults/, /item\.ja/, /dictationExplanationFor/]],
  ['components/ReadingComprehensionCheck.jsx', [/markReadingDone\(/, /recordSkillResult\(/, /UnknownChoiceButton/, /data-reading-explanation/, /<ReadingChoiceExplanations/]],
  ['WritingPlay.jsx', [/recordWritingCompletion\(/, /writingSegmentPositionResults/, /option\.tip/, /expr\.note/, /toggleMyGrammar/]],
  ['Diagnostic.jsx', [/recordDiagnosticResult\(/, /data-diagnostic-explanation/, /diagnosticChoiceNoteFor\(question, choice\)/, /question\.review/]],
]
for (const [filename, patterns] of sourceChecks) {
  const source = readFileSync(
    filename.includes('/') ? `${ROOT}/src/${filename}` : `${ROOT}/src/screens/${filename}`,
    'utf8',
  )
  for (const pattern of patterns) {
    assert(pattern.test(source), `習熟導線 ${filename}: ${pattern} がない`)
  }
}

// ── 集計 ─────────────────────────────────────────────────────────────

const sections = [
  ['語彙テスト候補', ALL_WORDS, LEVEL_ORDER],
  ['英文法', GRAMMAR, LEVEL_ORDER],
  ['熟語・構文', PHRASES, LEVEL_ORDER],
  ['長文内容理解', readingQuestions, READING_LEVEL_ORDER],
  ['リスニング', LISTENING_ITEMS, READING_LEVEL_ORDER],
  ['ディクテーション', DICTATION_ITEMS, LEVEL_ORDER],
  ['英作文の区切り', writingOptions, LEVEL_ORDER],
  ['診断専用読解', DIAGNOSTIC_READING_BANK, LEVEL_ORDER],
]
const totalQuestionUnits = sections.reduce((sum, [, items]) => sum + items.length, 0)
const lessonKeys = new Set(GRAMMAR_REFERENCE_UNITS.map((unit) => `${unit.level}\0${unit.topic}`))
const grammarWithLesson = GRAMMAR.filter((item) =>
  lessonKeys.has(`${item.level}\0${item.topic}`)).length

console.log('英語問題 全件監査')
console.log('='.repeat(68))
for (const [label, items, order] of sections) {
  console.log(`${label.padEnd(14)} ${String(items.length).padStart(6)}件  ${JSON.stringify(countsByLevel(items, order))}`)
}
console.log('-'.repeat(68))
console.log(`問題単位 合計       ${totalQuestionUnits}件`)
console.log('  ※診断の単語・文法・熟語は共有バンクから生成するため、重複加算していません。')
console.log('')
console.log('難易度（語彙は平均文字数、ほかは級別の平均英語語数）')
console.log(`  語彙         ${JSON.stringify(vocabDifficulty)}`)
console.log(`  英文法       ${JSON.stringify(grammarDifficulty)}`)
console.log(`  熟語・構文   ${JSON.stringify(phraseDifficulty)}`)
console.log(`  長文         ${JSON.stringify(readingDifficulty)}`)
console.log(`  リスニング   ${JSON.stringify(listeningDifficulty)}`)
console.log(`  ディクテーション ${JSON.stringify(dictationDifficulty)}`)
console.log(`  英作文       ${JSON.stringify(writingDifficulty)}`)
console.log(`  診断読解     ${JSON.stringify(diagnosticDifficulty)}`)
console.log('')
console.log('品質・習熟カバレッジ')
console.log(`  語彙の同級誤答2件: ${vocabSameLevelChoiceSets}/${ALL_WORDS.length}`)
console.log(`  語彙の同分野誤答2件: ${vocabSameFieldChoiceSets}/${ALL_WORDS.length}`)
console.log(`  熟語・構文の同級誤答2件: ${phraseSameLevelChoiceSets}/${PHRASES.length}`)
const syntaxItems = PHRASES.filter((item) => item.kind === 'syntax')
const syntaxFamilyCoverage = syntaxItems.filter((item) => syntaxFamilyFor(item)).length
console.log(
  `  構文のファミリー比較解説: ${syntaxFamilyCoverage}/${syntaxItems.length}` +
  `（${SYNTAX_FAMILY_GUIDES.length}ファミリー）`,
)
console.log(`  文法の即時解説＋同型例2文: ${GRAMMAR.length}/${GRAMMAR.length}`)
console.log(`  文法の正解を含む選択肢解説: ${grammarChoiceReasonCount}/${GRAMMAR.length * 4}（正解${grammarCorrectChoiceReasonCount}）`)
console.log(`  文法の解答前和訳: 意味判断${grammarMeaningCueCount}問・語形のみ非表示${grammarFormOnlyCount}問`)
console.log(`  文法の参考書につながる問題: ${grammarWithLesson}/${GRAMMAR.length}`)
console.log(`  診断3フォームの解説＋英文/和訳: ${diagnosticForms.length}/${diagnosticForms.length}`)
console.log(`  習熟導線: SRS・わからない・即時フィードバック・弱点復習を主要8画面で確認`)

if (errors.length) {
  console.error(`\n❌ 英語問題 全件監査 失敗（${errors.length}件）`)
  errors.slice(0, 60).forEach((error) => console.error(`  - ${error}`))
  if (errors.length > 60) console.error(`  …ほか${errors.length - 60}件`)
  stop(1)
}

console.log(`\n✅ 英語問題 全件監査OK: ${totalQuestionUnits}件 / エラー0件`)

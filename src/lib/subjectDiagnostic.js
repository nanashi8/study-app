// 社会・理科の実力診断：入試の範囲の全単元から2問ずつ出し、まちがえた単元にだけ確かめの1問を足して、
// 弱点の単元を見つける。範囲（scope）は、高校入試の中学社会・中学理科と、共通テストの高校地理・高校歴史の4つ。問題は演習と同じ「入試」の段の、自動で採点できる形（選ぶ・数を入れる・並べる）だけを使い、
// 残りの全単元を演習の画面（SubjectPractice）で通しで解く。記録の形と出来の決め方は subjectDiagnosticRecord.js。
import {
  SUBJECTS,
  examBasedQuestions,
  getSubjectQuestion,
  isHighSchoolBook,
  subjectUnits,
} from '../data/subjects/index.js'
import { EXAM_FREQUENCY } from '../data/subjects/examFrequency.js'
import { insertDiagnosticCheck } from './diagnosticRun.js'
import {
  SUBJECT_DIAGNOSTIC_BASE,
  normalizeSubjectDiagnostics,
  subjectDiagnosticNeed,
  subjectDiagnosticVerdict,
} from './subjectDiagnosticRecord.js'

/** 1問目と2問目を離すために、まとめて出す単元の数。 */
export const SUBJECT_DIAGNOSTIC_BLOCK = 5

export const SUBJECT_DIAGNOSTIC_VERDICTS = Object.freeze({
  ok: 'できた',
  unsure: 'あやふや',
  weak: '弱点',
  pending: '途中',
  todo: 'まだ',
})

const juniorBooks = (subject) => SUBJECTS[subject].books.filter((book) => !isHighSchoolBook(book.id)).map((book) => book.id)
const scope = (id, subject, label, exam, range, bookIds) => Object.freeze({ id, subject, label, exam, range, bookIds: Object.freeze(bookIds) })

// 診断の範囲。ID は記録（subjectDiagnosticEmpty.js）と出題数の表（examFrequency.js）の見出しと同じ。
// 高校は共通テストの科目に合わせ、探究に総合をふくめる（requests/2026-12-30-high-school-social-diagnostic.json）。
export const SUBJECT_DIAGNOSTIC_SCOPES = Object.freeze({
  social: scope('social', 'social', '中学社会', '高校入試', '高校入試の範囲', juniorBooks('social')),
  highGeography: scope('highGeography', 'social', '高校地理', '共通テスト', '共通テスト「地理総合，地理探究」の範囲', ['geoSogo', 'geoTankyu']),
  highHistory: scope('highHistory', 'social', '高校歴史', '共通テスト', '共通テスト「歴史総合，日本史探究」の範囲', ['hisSogo', 'jhsTankyu']),
  science: scope('science', 'science', '中学理科', '高校入試', '高校入試の範囲', juniorBooks('science')),
})

/** 教科のアプリで選べる範囲。 */
export const subjectDiagnosticScopes = (subject) => Object.values(SUBJECT_DIAGNOSTIC_SCOPES).filter((item) => item.subject === subject)

/** 冊をふくむ範囲。中学総合や、診断のない冊（高校の物理・化学）では、教科の中学の範囲。 */
export const subjectDiagnosticScopeOfBook = (subject, bookId) => (
  subjectDiagnosticScopes(subject).find((item) => item.bookIds.includes(bookId)) ?? SUBJECT_DIAGNOSTIC_SCOPES[subject])

/** 画面から渡された範囲の ID。教科にない範囲なら null。true は、範囲が教科ごとに1つだったときの開き方（途中からの再開で残る）。 */
export const readSubjectDiagnosticScope = (subject, value) => {
  if (value === true) return subject
  return subjectDiagnosticScopes(subject).some((item) => item.id === value) ? value : null
}

export const subjectDiagnosticBooks = (scopeId) => {
  const { subject, bookIds } = SUBJECT_DIAGNOSTIC_SCOPES[scopeId]
  return SUBJECTS[subject].books.filter((book) => bookIds.includes(book.id))
}

/** 範囲の全単元（教科書の順）。 */
export const subjectDiagnosticUnits = (scopeId) => subjectDiagnosticBooks(scopeId)
  .flatMap((book) => subjectUnits(SUBJECT_DIAGNOSTIC_SCOPES[scopeId].subject, book.id))

export const subjectDiagnosticUnit = (scopeId, unitId) => subjectDiagnosticUnits(scopeId).find((unit) => unit.id === unitId) ?? null

/** 入試で単元が問われた小問の数。 */
export const examFrequencyOf = (unit) => EXAM_FREQUENCY[subjectDiagnosticScopeOfBook(unit.subject, unit.book).id]?.[unit.id] ?? 0

// 出す順：冊の中は教科書の順のまま、冊どうしを均等にまぜる。途中でやめても、どの冊も同じくらい見られる。
export function subjectDiagnosticOrder(scopeId) {
  return subjectDiagnosticBooks(scopeId)
    .flatMap((book, bookIndex) => {
      const units = subjectUnits(SUBJECT_DIAGNOSTIC_SCOPES[scopeId].subject, book.id)
      return units.map((unit, index) => ({ unit, bookIndex, place: (index + 0.5) / units.length }))
    })
    .sort((a, b) => a.place - b.place || a.bookIndex - b.bookIndex)
    .map((row) => row.unit)
}

/** 診断に出せる問題：「入試」の段の、自動で採点できる形。 */
export const subjectDiagnosticPool = (unit) => unit.questions.filter((question) => question.level === 'exam' && question.kind !== 'written')

// 同じ回・同じ問題なら同じ値になる散らし方。
function scatter(text) {
  let hash = 2166136261
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  return (hash ^ (hash >>> 16)) >>> 0
}

/** 前の回までに出した問題の回数。受けている回は数えない。 */
function usageOf({ current, history }) {
  const counts = new Map()
  for (const entry of history) {
    if (entry.attempt === current?.attempt) continue
    for (const answers of Object.values(entry.units)) {
      for (const { id } of answers) counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  return counts
}

const answerKey = (question) => (question.kind === 'order' ? question.items.join('→') : String(question.answer))

// 単元の次の1問。この回で出した問題は出さず、同じ資料・同じ答えの問題を避け、前の回までに出した回数の少ない問題、
// 入試をもとにした問題の順に選ぶ。
export function pickSubjectDiagnosticQuestion(unit, { seed = 0, exclude = [], usage = new Map() } = {}) {
  const used = exclude.map(getSubjectQuestion).filter(Boolean)
  const sets = new Set(used.map((question) => question.set).filter(Boolean))
  const answers = new Set(used.map(answerKey))
  const examBased = new Set(examBasedQuestions(unit).map((question) => question.id))
  const ranked = subjectDiagnosticPool(unit)
    .filter((question) => !exclude.includes(question.id))
    .map((question) => ({
      question,
      score: [
        (question.set && sets.has(question.set)) || answers.has(answerKey(question)) ? 1 : 0,
        usage.get(question.id) ?? 0,
        examBased.has(question.id) ? 0 : 1,
        scatter(`${seed}:${question.id}`),
      ],
    }))
    .sort((a, b) => {
      for (let index = 0; index < a.score.length; index += 1) {
        if (a.score[index] !== b.score[index]) return a.score[index] - b.score[index]
      }
      return 0
    })
  return ranked[0]?.question ?? null
}

// 新しい単元を5単元ずつの組に分ける。最後の組が2単元以下なら前の組に入れ、同じ単元の2問を続けて出さない。
function inBlocks(units) {
  const blocks = []
  for (let index = 0; index < units.length; index += SUBJECT_DIAGNOSTIC_BLOCK) blocks.push(units.slice(index, index + SUBJECT_DIAGNOSTIC_BLOCK))
  if (blocks.length > 1 && blocks.at(-1).length <= 2) blocks.at(-2).push(...blocks.pop())
  return blocks
}

// 通しで解く残りの全部：中断する前にまちがえた単元の確かめの問題を先に、続けて残りの全単元を2問ずつ
// （5単元の1問目のあとに2問目を出し、次の5単元へ進む）。途中でやめた単元は残りの問題から続ける。
export function nextSubjectDiagnosticRun(record, scopeId) {
  const mine = normalizeSubjectDiagnostics(record)[scopeId]
  if (!mine?.current) return []
  const { seed, units } = mine.current
  const usage = usageOf(mine)
  const order = subjectDiagnosticOrder(scopeId)
  const answersOf = (unit) => units[unit.id] ?? []
  const pick = (unit, exclude) => pickSubjectDiagnosticQuestion(unit, { seed, exclude, usage })?.id ?? null
  const checks = order
    .filter((unit) => needsSubjectCheck(answersOf(unit)))
    .map((unit) => pick(unit, answersOf(unit).map((answer) => answer.id)))
  const open = order.filter((unit) => answersOf(unit).length < SUBJECT_DIAGNOSTIC_BASE)
  // 1問だけ解いた単元を先に片付ける。
  const fresh = [...open.filter((unit) => answersOf(unit).length), ...open.filter((unit) => !answersOf(unit).length)]
  const rest = inBlocks(fresh).flatMap((block) => {
    const firsts = []
    const seconds = []
    for (const unit of block) {
      const done = answersOf(unit).map((answer) => answer.id)
      if (!done.length) {
        const first = pick(unit, [])
        if (first) firsts.push(first)
        done.push(first)
      }
      seconds.push(pick(unit, done))
    }
    return [...firsts, ...seconds]
  })
  return [...checks, ...rest].filter(Boolean)
}

/** 2問を解いて、まちがいがあり、確かめの問題がまだの単元か。 */
const needsSubjectCheck = (answers) => answers.length >= SUBJECT_DIAGNOSTIC_BASE && answers.length < subjectDiagnosticNeed(answers)

// 通しの途中で単元の問題に答えたあとの並び。2問のうちまちがいがあれば、確かめの問題を5問あとに入れる。
export function subjectDiagnosticRunAfter(record, scopeId, ids, unitId, lastAnswered) {
  const mine = normalizeSubjectDiagnostics(record)[scopeId]
  const answers = mine?.current?.units[unitId] ?? []
  const unit = subjectDiagnosticUnit(scopeId, unitId)
  const waiting = ids.slice(lastAnswered + 1).some((id) => getSubjectQuestion(id)?.unitId === unitId)
  if (!unit || waiting || !needsSubjectCheck(answers)) return ids
  const check = pickSubjectDiagnosticQuestion(unit, {
    seed: mine.current.seed,
    exclude: answers.map((answer) => answer.id),
    usage: usageOf(mine),
  })
  return check ? insertDiagnosticCheck(ids, lastAnswered, check.id) : ids
}

/** 弱点・あやふやの単元を並べる順：入試の出題が多い順、同じなら教科書の順。 */
const byExamFrequency = (units) => [...units].sort((a, b) => examFrequencyOf(b) - examFrequencyOf(a) || a.order - b.order)

// 結果のまとめ。attempt を渡すと、履歴に残ったその回のまとめ（渡さなければ受けている回）。
export function summarizeSubjectDiagnostic(record, scopeId, attempt = null) {
  const { current, history } = normalizeSubjectDiagnostics(record)[scopeId]
  const entry = attempt == null || attempt === current?.attempt
    ? current
    : history.find((item) => item.attempt === attempt) ?? null
  if (!entry) return null
  const units = subjectDiagnosticUnits(scopeId)
  const answersOf = (unit) => entry.units[unit.id] ?? []
  const verdictOf = (unit) => subjectDiagnosticVerdict(answersOf(unit))
  const counts = { ok: 0, unsure: 0, weak: 0, pending: 0, todo: 0 }
  for (const unit of units) counts[verdictOf(unit)] += 1
  const books = subjectDiagnosticBooks(scopeId).map((book) => {
    const mine = units.filter((unit) => unit.book === book.id)
    const solved = mine.filter((unit) => ['ok', 'unsure', 'weak'].includes(verdictOf(unit)))
    const parts = []
    for (const unit of mine) {
      if (parts.at(-1)?.part === unit.part) parts.at(-1).units.push(unit)
      else parts.push({ part: unit.part, units: [unit] })
    }
    return {
      book,
      units: mine,
      parts,
      weak: mine.filter((unit) => verdictOf(unit) === 'weak').length,
      rate: solved.length ? solved.filter((unit) => verdictOf(unit) === 'ok').length / solved.length : null,
    }
  })
  return {
    scopeId,
    attempt: entry.attempt,
    day: entry.day,
    isCurrent: entry.attempt === current?.attempt,
    units,
    answersOf,
    verdictOf,
    counts,
    total: units.length,
    solved: counts.ok + counts.unsure + counts.weak,
    finished: counts.todo === 0 && counts.pending === 0,
    books,
    weak: byExamFrequency(units.filter((unit) => verdictOf(unit) === 'weak')),
    unsure: byExamFrequency(units.filter((unit) => verdictOf(unit) === 'unsure')),
    // 1問でもまちがえたが、判定がまだの単元（中断したときに残る）。
    unchecked: byExamFrequency(units.filter((unit) => verdictOf(unit) === 'pending' && answersOf(unit).some((answer) => !answer.ok))),
  }
}

/** 回ごとの成績（新しい回から）。どちらも解き終えた回なら、前の回から弱点がいくつ増減したかをつける。 */
export function subjectDiagnosticHistory(record, scopeId) {
  const base = normalizeSubjectDiagnostics(record)
  const rows = base[scopeId].history.map((entry) => summarizeSubjectDiagnostic(base, scopeId, entry.attempt))
  return rows.map((row) => {
    const previous = row.finished ? rows.filter((other) => other.finished && other.attempt < row.attempt).at(-1) : null
    return { ...row, change: previous ? { attempt: previous.attempt, weak: row.counts.weak - previous.counts.weak } : null }
  }).reverse()
}

/** 弱点の単元をまとめて演習するときの問題（入試の段の、文で書く問題をふくむ全部）。 */
export const subjectDiagnosticPracticeIds = (units) => units
  .flatMap((unit) => unit.questions.filter((question) => question.level === 'exam').map((question) => question.id))

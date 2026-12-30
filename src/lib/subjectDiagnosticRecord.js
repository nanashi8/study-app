// 社会・理科の実力診断の記録：回を始める・答えを足す・読み直す。
// 記録の保存とクラウド同期（lib/deferredDataModules.js）が使うので、教科のデータ（data/subjects/index.js）は読まない。
// 範囲（scopeId。social・science・highGeography・highHistory）と単元の ID は、入試の出題数の表（範囲の全単元を持つ）で確かめる。
import { EXAM_FREQUENCY } from '../data/subjects/examFrequency.js'
import { emptySubjectDiagnostics } from './subjectDiagnosticEmpty.js'

export { emptySubjectDiagnostics }

/** 1単元に出す問題の数と、どちらかをまちがえたときに足す確かめの問題をふくめた数。 */
export const SUBJECT_DIAGNOSTIC_BASE = 2
export const SUBJECT_DIAGNOSTIC_MAX = 3

const HISTORY_LIMIT = 20

const isSeed = (value) => Number.isInteger(value) && value >= 0 && value <= 0xffffffff
const newSeed = () => Math.floor(Math.random() * 0x100000000)
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const isScope = (scopeId) => Object.hasOwn(EXAM_FREQUENCY, scopeId)

/** 単元の答えの並び。2問とも正解なら確かめの問題は要らないので、2問で切る。 */
function normalizeAnswers(value) {
  if (!Array.isArray(value)) return []
  const answers = []
  for (const answer of value) {
    if (typeof answer?.id !== 'string' || answers.some((item) => item.id === answer.id)) continue
    answers.push({ id: answer.id, ok: answer.ok === true })
    if (answers.length === subjectDiagnosticNeed(answers)) break
  }
  return answers
}

function normalizeUnits(scopeId, units) {
  if (!isRecord(units)) return {}
  return Object.fromEntries(Object.entries(units)
    .filter(([id]) => Object.hasOwn(EXAM_FREQUENCY[scopeId], id))
    .map(([id, answers]) => [id, normalizeAnswers(answers)])
    .filter(([, answers]) => answers.length))
}

const dayOf = (value, fallback = 0) => (Number.isFinite(value) ? value : fallback)

function normalizeOne(scopeId, value) {
  if (!isRecord(value)) return { current: null, history: [] }
  const history = (Array.isArray(value.history) ? value.history : [])
    .filter((entry) => isRecord(entry) && Number.isSafeInteger(entry.attempt))
    .map((entry) => ({
      attempt: entry.attempt,
      day: dayOf(entry.day),
      units: normalizeUnits(scopeId, entry.units),
    }))
    .slice(-HISTORY_LIMIT)
  const current = isRecord(value.current) && Number.isSafeInteger(value.current.attempt)
    ? {
        attempt: value.current.attempt,
        day: dayOf(value.current.day),
        seed: isSeed(value.current.seed) ? value.current.seed : 0,
        units: normalizeUnits(scopeId, value.current.units),
      }
    : null
  return { current, history }
}

export function normalizeSubjectDiagnostics(value) {
  const source = isRecord(value) ? value : {}
  return Object.fromEntries(Object.keys(emptySubjectDiagnostics())
    .map((scopeId) => [scopeId, normalizeOne(scopeId, source[scopeId])]))
}

/** この単元で解く問題の数。初めの2問が2問とも正解なら2問、1問でもまちがえたら3問。 */
export function subjectDiagnosticNeed(answers) {
  const first = answers.slice(0, SUBJECT_DIAGNOSTIC_BASE)
  return first.some((answer) => !answer.ok) ? SUBJECT_DIAGNOSTIC_MAX : SUBJECT_DIAGNOSTIC_BASE
}

// 単元の出来。2問とも正解＝できた。1問でもまちがえたら確かめの1問を出し、3問中2問正解＝あやふや、1問以下＝弱点。
export function subjectDiagnosticVerdict(answers = []) {
  if (!answers.length) return 'todo'
  if (answers.length < subjectDiagnosticNeed(answers)) return 'pending'
  if (answers.length === SUBJECT_DIAGNOSTIC_BASE) return 'ok'
  return answers.filter((answer) => answer.ok).length >= SUBJECT_DIAGNOSTIC_BASE ? 'unsure' : 'weak'
}

// 新しい回を始める。種は回ごとに決めて記録に残し、途中で閉じても同じ問題の続きから解けるようにする。
export function startSubjectDiagnostic(record, scopeId, day = 0, seed = newSeed()) {
  const base = normalizeSubjectDiagnostics(record)
  if (!isScope(scopeId)) return base
  const { current, history } = base[scopeId]
  const attempt = Math.max(-1, current?.attempt ?? -1, ...history.map((entry) => entry.attempt)) + 1
  return { ...base, [scopeId]: { current: { attempt, day, seed, units: {} }, history } }
}

// 答えを足す。同じ問題をもう一度解いたとき・単元の問題を解き終えているときは、初めの答えのままにする。
// 受けている回は、答えるたびに履歴の同じ回の行へ写すので、途中で受け直しても残る。
export function recordSubjectDiagnosticAnswer(record, scopeId, unitId, questionId, ok) {
  const base = normalizeSubjectDiagnostics(record)
  if (!isScope(scopeId) || !Object.hasOwn(EXAM_FREQUENCY[scopeId], unitId) || typeof questionId !== 'string') return base
  const { current, history } = base[scopeId]
  if (!current) return base
  const answers = current.units[unitId] ?? []
  if (answers.some((answer) => answer.id === questionId) || (answers.length && answers.length >= subjectDiagnosticNeed(answers))) return base
  const next = { ...current, units: { ...current.units, [unitId]: [...answers, { id: questionId, ok: ok === true }] } }
  const entry = { attempt: next.attempt, day: next.day, units: next.units }
  return {
    ...base,
    [scopeId]: {
      current: next,
      history: [...history.filter((item) => item.attempt !== next.attempt), entry]
        .sort((a, b) => a.attempt - b.attempt)
        .slice(-HISTORY_LIMIT),
    },
  }
}

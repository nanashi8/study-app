// 中学の社会・理科の教材の入口。冊ごとのファイルを集め、語句と問題に ID を付け、引き方・出題の選び方をまとめる。
// 本文の書き方は meta.js の冒頭。出題の順は全教材共通の決まり（lib/studyOrder.js）に従う。
import { pointNotesFor } from './pointNotes.js'
import { CHOICE_REWRITES } from './choiceRewrites.js'
import { fixPairAnswer } from './pairAnswerFixes.js'
import { CHOICE_LENGTH_FIXES, choiceLengthPairs } from './choiceLengthFixes.js'
import { NOTE_REWRITES } from './noteRewrites.js'
import { NOTE_EXPANSIONS } from './noteExpansions.js'
import { GEOGRAPHY_UNITS } from './geography.js'
import { HISTORY_UNITS } from './history.js'
import { CIVICS_UNITS } from './civics.js'
import { GEO_SOGO_UNITS } from './geoSogo.js'
import { HIS_SOGO_UNITS } from './hisSogo.js'
import { GEO_TANKYU_UNITS } from './geoTankyu.js'
import { JHS_TANKYU_UNITS } from './jhsTankyu.js'
import { SCIENCE1_UNITS } from './science1.js'
import { SCIENCE2_UNITS } from './science2.js'
import { SCIENCE3_UNITS } from './science3.js'
import { PHYSICS_UNITS } from './physics.js'
import { CHEMISTRY_UNITS } from './chemistry.js'
import { GEOGRAPHY_EXAM_QUESTIONS } from './geographyExam.js'
import { HISTORY_EXAM_QUESTIONS } from './historyExam.js'
import { CIVICS_EXAM_QUESTIONS } from './civicsExam.js'
import { SCIENCE1_EXAM_QUESTIONS } from './science1Exam.js'
import { SCIENCE2_EXAM_QUESTIONS } from './science2Exam.js'
import { SCIENCE3_EXAM_QUESTIONS } from './science3Exam.js'
import { GEOGRAPHY_WRITTEN_QUESTIONS } from './geographyWritten.js'
import { HISTORY_WRITTEN_QUESTIONS } from './historyWritten.js'
import { CIVICS_WRITTEN_QUESTIONS } from './civicsWritten.js'
import { GEOGRAPHY_MATERIAL_QUESTIONS } from './geographyMaterial.js'
import { HISTORY_MATERIAL_QUESTIONS } from './historyMaterial.js'
import { CIVICS_MATERIAL_QUESTIONS } from './civicsMaterial.js'
import { GEO_SOGO_MATERIAL_QUESTIONS } from './geoSogoMaterial.js'
import { HIS_SOGO_MATERIAL_QUESTIONS } from './hisSogoMaterial.js'
import { GEO_TANKYU_MATERIAL_QUESTIONS } from './geoTankyuMaterial.js'
import { JHS_TANKYU_MATERIAL_QUESTIONS } from './jhsTankyuMaterial.js'
import { GEO_SOGO_ADDED_QUESTIONS, GEO_SOGO_ADDED_TERMS } from './geoSogoAdded.js'
import { HIS_SOGO_ADDED_QUESTIONS, HIS_SOGO_ADDED_TERMS } from './hisSogoAdded.js'
import { GEO_TANKYU_ADDED_QUESTIONS, GEO_TANKYU_ADDED_TERMS } from './geoTankyuAdded.js'
import { JHS_TANKYU_ADDED_QUESTIONS, JHS_TANKYU_ADDED_TERMS } from './jhsTankyuAdded.js'
import { PHYSICS_ADDED_QUESTIONS, PHYSICS_ADDED_TERMS } from './physicsAdded.js'
import { CHEMISTRY_ADDED_QUESTIONS, CHEMISTRY_ADDED_TERMS } from './chemistryAdded.js'
import { SCIENCE1_ADDED_QUESTIONS, SCIENCE1_ADDED_TERMS } from './science1Added.js'
import { SCIENCE2_ADDED_QUESTIONS, SCIENCE2_ADDED_TERMS } from './science2Added.js'
import { SCIENCE3_ADDED_QUESTIONS, SCIENCE3_ADDED_TERMS } from './science3Added.js'
import { SCIENCE_DIAGRAM_QUESTIONS } from './scienceAddedDiagrams.js'
import { SCIENCE1_ARRANGE } from './science1Arrange.js'
import { SCIENCE2_ARRANGE } from './science2Arrange.js'
import { SCIENCE3_ARRANGE } from './science3Arrange.js'
import { SCIENCE_GAP_QUESTIONS, SCIENCE_GAP_TERMS } from './scienceGapFill.js'
import { GEOGRAPHY_EXTRA_TERMS } from './geographyTerms.js'
import { HISTORY_EXTRA_TERMS } from './historyTerms.js'
import { CIVICS_EXTRA_TERMS } from './civicsTerms.js'
import { JUNIOR_COMBINED_ID, SUBJECTS, SUBJECT_IDS, PRACTICE_LEVEL_IDS, isHighSchoolBook } from './meta.js'
import { CHOICE_KIND_FIXES } from './choiceKindFixes.js'
import { CHOICE_LEAK_FIXES, FIGURE_CAPTION_LEAK_FIXES, QUESTION_TEXT_LEAK_FIXES, TERM_MEANING_LEAK_FIXES } from './answerLeakFixes.js'
import { clarityFixedFigure } from './figureClarityFixes.js'
import { TERM_BROADER, TERM_KIND_FALLBACK, TERM_KIND_LAST_FALLBACK, TERM_KINDS, TERM_SAME_THINGS } from './termKinds.js'
import { orderForStudy, pickInStudyOrder, rankQuestionsForStudy } from '../../lib/studyOrder.js'
import { mixItemsForStudy, mixRankedForStudy, questionMixStockOf } from '../../lib/studyMix.js'

export * from './meta.js'

const BOOK_SOURCES = Object.freeze({
  geography: GEOGRAPHY_UNITS,
  history: HISTORY_UNITS,
  civics: CIVICS_UNITS,
  geoSogo: GEO_SOGO_UNITS,
  hisSogo: HIS_SOGO_UNITS,
  geoTankyu: GEO_TANKYU_UNITS,
  jhsTankyu: JHS_TANKYU_UNITS,
  science1: SCIENCE1_UNITS,
  science2: SCIENCE2_UNITS,
  science3: SCIENCE3_UNITS,
  physics: PHYSICS_UNITS,
  chemistry: CHEMISTRY_UNITS,
})

// 中学の6冊の、実際の公立高校入試の問題をもとにした入試の段の問題（単元ID → 問題の並び）。
// 単元の問題の後ろに続けるので、ID は単元の問題の続きの番号になる（足すときは末尾へ）。
// もとにした入試（都道府県・年度・大問と小問）は docs/audits/junior-exam-basis.json。
const EXAM_SOURCES = Object.freeze({
  ...GEOGRAPHY_EXAM_QUESTIONS,
  ...HISTORY_EXAM_QUESTIONS,
  ...CIVICS_EXAM_QUESTIONS,
  ...SCIENCE1_EXAM_QUESTIONS,
  ...SCIENCE2_EXAM_QUESTIONS,
  ...SCIENCE3_EXAM_QUESTIONS,
})

/** 入試をもとに足した問題がある単元の ID と、その問題の並び。 */
export const examSourceQuestions = (unitId) => EXAM_SOURCES[unitId] ?? []

// 中学の社会の「文で書く」問題（単元ID → 問題の並び）。入試をもとにした問題のあとに続ける（足すときは末尾へ）。
const WRITTEN_SOURCES = Object.freeze({
  ...GEOGRAPHY_WRITTEN_QUESTIONS,
  ...HISTORY_WRITTEN_QUESTIONS,
  ...CIVICS_WRITTEN_QUESTIONS,
})

// 中学の社会の重要語句の続き（単元ID → 語句の並び）。単元の語句のあとに続ける（足すときは末尾へ）。
const EXTRA_TERM_SOURCES = Object.freeze({
  ...GEOGRAPHY_EXTRA_TERMS,
  ...HISTORY_EXTRA_TERMS,
  ...CIVICS_EXTRA_TERMS,
  // 中学の理科の、入試の形で広げた語句（science1Added.js〜science3Added.js）。
  ...SCIENCE1_ADDED_TERMS,
  ...SCIENCE2_ADDED_TERMS,
  ...SCIENCE3_ADDED_TERMS,
  // 高校の6冊を、共通テストの範囲を網羅するように広げた語句（requests/2026-12-04-high-school-common-test-expand.json）。
  ...GEO_SOGO_ADDED_TERMS,
  ...HIS_SOGO_ADDED_TERMS,
  ...GEO_TANKYU_ADDED_TERMS,
  ...JHS_TANKYU_ADDED_TERMS,
  ...PHYSICS_ADDED_TERMS,
  ...CHEMISTRY_ADDED_TERMS,
})

/** 単元の重要語句の続き（理科は、前の評価用の入試9回の穴を埋めた語句 scienceGapFill.js が後ろに続く）。 */
export const extraSourceTerms = (unitId) => [...(EXTRA_TERM_SOURCES[unitId] ?? []), ...(SCIENCE_GAP_TERMS[unitId] ?? [])]

/** 単元の「文で書く」問題の並び。 */
export const writtenSourceQuestions = (unitId) => WRITTEN_SOURCES[unitId] ?? []

// 中学の社会の、資料を読んで答える入試の段の問題（単元ID → 問題）。文で書く問題のあとに続く。
const MATERIAL_SOURCES = Object.freeze({
  ...GEOGRAPHY_MATERIAL_QUESTIONS,
  ...HISTORY_MATERIAL_QUESTIONS,
  ...CIVICS_MATERIAL_QUESTIONS,
  // 高校の社会4冊の、共通テストの形の資料を読む問題（入試の段に8問ずつ。requests/2026-12-04-high-school-common-test-100.json）。
  ...GEO_SOGO_MATERIAL_QUESTIONS,
  ...HIS_SOGO_MATERIAL_QUESTIONS,
  ...GEO_TANKYU_MATERIAL_QUESTIONS,
  ...JHS_TANKYU_MATERIAL_QUESTIONS,
})

/** 単元の、資料を読んで答える問題の並び（資料を読む問題17問と資料を読んで書く問題10問）。 */
export const materialSourceQuestions = (unitId) => MATERIAL_SOURCES[unitId] ?? []

// 中学の理科の、入試の形で広げた問題（単元ID → 問題。用語・図を読む・計算・式を組み立てる・文で書く）。単元の問題のいちばん後ろに続く。
const SCIENCE_ADDED_SOURCES = Object.freeze({
  ...SCIENCE1_ADDED_QUESTIONS,
  ...SCIENCE2_ADDED_QUESTIONS,
  ...SCIENCE3_ADDED_QUESTIONS,
})

/** 単元の、入試の形で広げた理科の問題の並び（図解を読む問題、前の評価用の入試9回の穴を埋めた問題 scienceGapFill.js の順に続く）。 */
export const scienceAddedQuestions = (unitId) => [...(SCIENCE_ADDED_SOURCES[unitId] ?? []), ...(SCIENCE_DIAGRAM_QUESTIONS[unitId] ?? []), ...(SCIENCE_GAP_QUESTIONS[unitId] ?? [])]

/** 単元の問題のうち、入試をもとに足した問題（そのあとに文で書く問題・資料の問題・理科の入試の形で広げた問題が続く）。中学の単元で使う。 */
export const examBasedQuestions = (unit) => {
  const after = writtenSourceQuestions(unit.id).length + materialSourceQuestions(unit.id).length + scienceAddedQuestions(unit.id).length
  const end = unit.questions.length - after
  return unit.questions.slice(end - examSourceQuestions(unit.id).length, end)
}

/** 単元の、scienceGapFill.js の問題の並び（scienceAddedQuestions のいちばん後ろの部分）。 */
export const scienceGapQuestions = (unitId) => SCIENCE_GAP_QUESTIONS[unitId] ?? []

// 高校の6冊を、共通テストの範囲を網羅するように広げた問題（単元ID → 問題。正誤の組み合わせ・4つの文から選ぶ・並べる・図を読む・数を求める）。
// 単元の問題のいちばん後ろに続く（requests/2026-12-04-high-school-common-test-expand.json）。
const HIGH_ADDED_SOURCES = Object.freeze({
  ...GEO_SOGO_ADDED_QUESTIONS,
  ...HIS_SOGO_ADDED_QUESTIONS,
  ...GEO_TANKYU_ADDED_QUESTIONS,
  ...JHS_TANKYU_ADDED_QUESTIONS,
  ...PHYSICS_ADDED_QUESTIONS,
  ...CHEMISTRY_ADDED_QUESTIONS,
})

/** 単元の、共通テストの範囲を網羅するように広げた高校の問題の並び。 */
export const highAddedQuestions = (unitId) => HIGH_ADDED_SOURCES[unitId] ?? []

const pad2 = (number) => String(number).padStart(2, '0')

// 答えの一部が出ていた文の書き直し（answerLeakFixes.js）を当てる。元の文が合わなければ止める。
function leakFixed(table, id, text, file = 'answerLeakFixes.js') {
  const fix = table[id]
  if (!fix) return text
  if (fix[0] !== text) throw new Error(`${id}: 書き直す元の文「${fix[0]}」が今の文「${text}」と合わない（${file}）`)
  return fix[1]
}

function finalizeTerm(unit, entry, index) {
  const [term, rawMeaning, extra = {}] = entry
  const id = `${unit.id}-t${pad2(index + 1)}`
  const meaning = leakFixed(TERM_MEANING_LEAK_FIXES, id, rawMeaning)
  return Object.freeze({
    id,
    unitId: unit.id,
    subject: unit.subject,
    book: unit.book,
    term,
    meaning,
    note: extra.note ?? '',
    // 語句を書いて答えるときに正解にする別の書き方（略称・別の呼び名）。
    accept: Object.freeze([...(extra.accept ?? [])]),
  })
}

// 正解だけが目立つ選択肢を直した書き直し（choiceRewrites.js）を当てる。正解（先頭）は書き直さない。
function rewriteChoices(id, choices) {
  const rewrites = CHOICE_REWRITES[id] ?? []
  const noteRewrites = NOTE_REWRITES[id] ?? []
  const kindFixes = CHOICE_KIND_FIXES[id] ?? []
  const leakFixes = CHOICE_LEAK_FIXES[id] ?? []
  const noteExpansions = NOTE_EXPANSIONS[id] ?? []
  const lengthFix = CHOICE_LENGTH_FIXES[id]
  if (!rewrites.length && !noteRewrites.length && !kindFixes.length && !leakFixes.length && !noteExpansions.length && !lengthFix) return choices
  const next = choices.map((choice) => [...choice])
  for (const [from, to, note] of rewrites) {
    const at = next.findIndex(([text]) => text === from)
    if (at < 0) throw new Error(`${id}: 書き直す選択肢「${from}」がない（choiceRewrites.js）`)
    if (at === 0) throw new Error(`${id}: 正解「${from}」は書き直さない（choiceRewrites.js）`)
    if (next.some(([text]) => text === to)) throw new Error(`${id}: 書き直した選択肢「${to}」がほかの選択肢と同じ（choiceRewrites.js）`)
    next[at] = [to, note]
  }
  for (const [choice, from, to] of noteRewrites) {
    const at = next.findIndex(([text]) => text === choice)
    if (at < 0) throw new Error(`${id}: 説明を書き直す選択肢「${choice}」がない（noteRewrites.js）`)
    if (next[at][1] !== from) throw new Error(`${id}: 「${choice}」の説明が「${from}」ではない（noteRewrites.js）`)
    next[at] = [choice, to]
  }
  for (const [from, to, note] of kindFixes) {
    const at = next.findIndex(([text]) => text === from)
    if (at < 0) throw new Error(`${id}: 入れかえる選択肢「${from}」がない（choiceKindFixes.js）`)
    if (at === 0) throw new Error(`${id}: 正解「${from}」は入れかえない（choiceKindFixes.js）`)
    if (next.some(([text]) => text === to)) throw new Error(`${id}: 入れかえた選択肢「${to}」がほかの選択肢と同じ（choiceKindFixes.js）`)
    next[at] = [to, note]
  }
  // 問題文に出る答えの一部を、誤りの選択肢にも入れて手がかりにしない入れかえ（answerLeakFixes.js）。
  for (const [from, to, note] of leakFixes) {
    const at = next.findIndex(([text]) => text === from)
    if (at < 0) throw new Error(`${id}: 入れかえる選択肢「${from}」がない（answerLeakFixes.js）`)
    if (at === 0) throw new Error(`${id}: 正解「${from}」は入れかえない（answerLeakFixes.js）`)
    if (next.some(([text]) => text === to)) throw new Error(`${id}: 入れかえた選択肢「${to}」がほかの選択肢と同じ（answerLeakFixes.js）`)
    next[at] = [to, note]
  }
  // 短くて理由の分からなかった説明を、理由の分かる文にする（noteExpansions.js）。ほかの書き直しを全部当てたあとの説明と照らす。
  for (const [choice, from, to] of noteExpansions) {
    const at = next.findIndex(([text]) => text === choice)
    if (at < 0) throw new Error(`${id}: 説明を書き直す選択肢「${choice}」がない（noteExpansions.js）`)
    if (next[at][1] !== from) throw new Error(`${id}: 「${choice}」の説明が「${from}」ではない（noteExpansions.js）`)
    next[at] = [choice, to]
  }
  // 正解だけがいちばん長くならないように、誤りの選択肢の長さをそろえる（choiceLengthFixes.js）。説明は変えない。
  for (const [from, to] of choiceLengthPairs(id)) {
    const at = next.findIndex(([text]) => text === from)
    if (at < 0) throw new Error(`${id}: 長さをそろえる選択肢「${from}」がない（choiceLengthFixes.js）`)
    if (at === 0) throw new Error(`${id}: 正解「${from}」は書き直さない（choiceLengthFixes.js）`)
    if (next.some(([text]) => text === to)) throw new Error(`${id}: 書き直した選択肢「${to}」がほかの選択肢と同じ（choiceLengthFixes.js）`)
    next[at] = [to, next[at][1]]
  }
  return next
}

// 図の見出しに答えの一部が出ていたものの書き直し（answerLeakFixes.js）。
function leakFixedFigure(id, figure) {
  const fix = FIGURE_CAPTION_LEAK_FIXES[id]
  if (!fix || !figure) return figure ?? null
  if (figure.caption !== fix[0]) throw new Error(`${id}: 書き直す図の見出し「${fix[0]}」が今の見出し「${figure.caption}」と合わない（answerLeakFixes.js）`)
  return { ...figure, caption: fix[1] }
}

// 中学理科の「文で書く」問題は、文の札を並べて答える（requests/2026-12-30-science-written-arrange-prototype.json）。
const WRITTEN_ARRANGE = Object.freeze({ ...SCIENCE1_ARRANGE, ...SCIENCE2_ARRANGE, ...SCIENCE3_ARRANGE })

function finalizeQuestion(unit, question, index) {
  const kind = question.kind ?? 'choice'
  const base = {
    id: `${unit.id}-q${pad2(index + 1)}`,
    unitId: unit.id,
    subject: unit.subject,
    book: unit.book,
    level: question.level,
    kind,
    text: leakFixed(QUESTION_TEXT_LEAK_FIXES, `${unit.id}-q${pad2(index + 1)}`, question.text),
    // 分かりにくかった図の書き直し（figureClarityFixes.js）。
    figure: clarityFixedFigure(`${unit.id}-q${pad2(index + 1)}`, leakFixedFigure(`${unit.id}-q${pad2(index + 1)}`, question.figure)),
    explanation: question.explanation ?? '',
    // 図を使う問題の「図の読み取り方」（図のどこを見て、どう判断するか）。答えたあとの解説に出す。
    read: Object.freeze([...(question.read ?? [])]),
    // 資料つきの問題の資料のまとまり（同じ資料に置いた設問は同じ値。requests/2026-12-01-material-sets.json）。
    ...(question.set ? { set: question.set } : {}),
  }
  if (kind === 'choice') {
    // 正誤の組み合わせの問題は、正解の組み合わせをならす（pairAnswerFixes.js）。
    const paired = fixPairAnswer(base.id, { text: base.text, choices: rewriteChoices(base.id, question.choices), explanation: base.explanation })
    const source = paired.choices
    const choices = source.map(([text]) => text)
    return Object.freeze({
      ...base,
      text: paired.text,
      explanation: paired.explanation,
      choices: Object.freeze(choices),
      answer: choices[0],
      notes: Object.freeze(Object.fromEntries(source.map(([text, note]) => [text, note]))),
    })
  }
  if (kind === 'written') {
    return Object.freeze({
      ...base,
      model: question.model,
      rubric: Object.freeze(question.rubric.map(([point, note]) => Object.freeze([point, note]))),
      ...(WRITTEN_ARRANGE[base.id] ? { arrange: WRITTEN_ARRANGE[base.id] } : {}),
    })
  }
  if (kind === 'number') {
    return Object.freeze({
      ...base,
      answer: question.answer,
      unit: question.unit ?? '',
      steps: Object.freeze([...(question.steps ?? [])]),
    })
  }
  return Object.freeze({
    ...base,
    items: Object.freeze(question.items.map(([text]) => text)),
    notes: Object.freeze(Object.fromEntries(question.items.map(([text, note]) => [text, note]))),
  })
}

function finalizeUnit(subject, bookId, source, order) {
  const unit = {
    id: source.id,
    subject,
    book: bookId,
    order,
    part: source.part ?? '',
    chapter: source.chapter ?? '',
    title: source.title,
    goal: source.goal ?? '',
    // 共通テストでの出方（高校の4冊の単元だけ）。
    exam: source.exam ?? '',
    // 要点に書き足した文（add）と、本文で黒塗りにする出題箇所（marks）。requests/2026-12-03-subject-point-blackout.json。
    points: Object.freeze((source.points ?? []).map((point, index) => {
      const notes = pointNotesFor(source.id, index)
      // 高校の物理・化学は、隠す語句（mark）と書き足した文（add）を単元のファイルの要点に書く。
      const { mark: ownMarks = [], add: ownAdd = [], show: ownShow = [], ...rest } = point
      return Object.freeze({
        ...rest,
        ...(rest.figure ? { figure: clarityFixedFigure(`${source.id}-p${index + 1}`, rest.figure) } : {}),
        marks: Object.freeze([...ownMarks, ...(notes?.mark ?? [])]),
        add: Object.freeze([...ownAdd, ...(notes?.add ?? [])]),
        // その要点では見せる重要語句（requests/2026-12-03-subject-point-mask-quality.json）。
        show: Object.freeze([...ownShow, ...(notes?.show ?? [])]),
      })
    })),
  }
  unit.terms = Object.freeze([...(source.terms ?? []), ...extraSourceTerms(source.id)].map((entry, index) => finalizeTerm(unit, entry, index)))
  unit.questions = Object.freeze([...(source.questions ?? []), ...examSourceQuestions(source.id), ...writtenSourceQuestions(source.id), ...materialSourceQuestions(source.id), ...scienceAddedQuestions(source.id), ...highAddedQuestions(source.id)].map((question, index) => finalizeQuestion(unit, question, index)))
  return Object.freeze(unit)
}

const UNITS_BY_SUBJECT = Object.freeze(Object.fromEntries(SUBJECT_IDS.map((subject) => {
  let order = 0
  const units = SUBJECTS[subject].books.flatMap((book) => (
    BOOK_SOURCES[book.id].map((source) => finalizeUnit(subject, book.id, source, order++))
  ))
  return [subject, Object.freeze(units)]
})))

export const ALL_SUBJECT_UNITS = Object.freeze(SUBJECT_IDS.flatMap((subject) => UNITS_BY_SUBJECT[subject]))
export const ALL_SUBJECT_TERMS = Object.freeze(ALL_SUBJECT_UNITS.flatMap((unit) => unit.terms))
export const ALL_SUBJECT_QUESTIONS = Object.freeze(ALL_SUBJECT_UNITS.flatMap((unit) => unit.questions))

const UNIT_BY_ID = new Map(ALL_SUBJECT_UNITS.map((unit) => [unit.id, unit]))
const TERM_BY_ID = new Map(ALL_SUBJECT_TERMS.map((term) => [term.id, term]))
const QUESTION_BY_ID = new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))

export const subjectUnits = (subject, bookId = null) => (UNITS_BY_SUBJECT[subject] ?? [])
  .filter((unit) => !bookId || unit.book === bookId || (bookId === JUNIOR_COMBINED_ID && !isHighSchoolBook(unit.book)))
export const subjectTerms = (subject, bookId = null) => subjectUnits(subject, bookId).flatMap((unit) => unit.terms)
export const subjectQuestions = (subject, bookId = null) => subjectUnits(subject, bookId).flatMap((unit) => unit.questions)
export const getSubjectUnit = (id) => UNIT_BY_ID.get(id) ?? null
export const getSubjectTerm = (id) => TERM_BY_ID.get(id) ?? null
export const getSubjectQuestion = (id) => QUESTION_BY_ID.get(id) ?? null

/** 単元の見出し（教科書の編・章と単元名）。 */
// 単元の資料つきの問題を、資料ごとのまとまりにする。1つの資料に複数の設問・問題箇所を置き、続けて解く
// （requests/2026-12-01-material-sets.json）。figure は最初の設問の資料（ほかの設問も題を除いて同じ図）。
const MATERIAL_SETS_BY_UNIT = new Map()
export function materialSets(unitId) {
  if (MATERIAL_SETS_BY_UNIT.has(unitId)) return MATERIAL_SETS_BY_UNIT.get(unitId)
  const sets = []
  for (const question of getSubjectUnit(unitId)?.questions ?? []) {
    if (!question.set) continue
    let set = sets.find((item) => item.id === question.set)
    if (!set) {
      set = { id: question.set, unitId, figure: question.figure, questionIds: [] }
      sets.push(set)
    }
    set.questionIds.push(question.id)
  }
  const frozen = Object.freeze(sets.map((set) => Object.freeze({ ...set, questionIds: Object.freeze(set.questionIds) })))
  MATERIAL_SETS_BY_UNIT.set(unitId, frozen)
  return frozen
}

export const unitHeading = (unit) => [unit.chapter, unit.title].filter(Boolean).join(' ')

/** 単元の問題（段階を指定すればその段階だけ）。 */
export const unitQuestions = (unitId, level = 'all') => (getSubjectUnit(unitId)?.questions ?? [])
  .filter((question) => level === 'all' || question.level === level)

// ── 語句テスト：語句の意味を読んで、その語句を選ぶ。選択肢の説明は、それぞれの語句の意味そのもの。─────────

function hashSeed(value) {
  let hash = 2166136261
  const text = String(value)
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** 決まった種（問題ID）で並べ替える。同じ問題はいつ解いても同じ並びになる。 */
export function seededShuffle(list, seed) {
  return [...list]
    .map((item, index) => ({ item, key: hashSeed(`${seed}:${index}:${typeof item === 'string' ? item : JSON.stringify(item)}`) }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item)
}

// 誤答の語句は、正解と同じ種類の語句（人物なら人物。termKinds.js）から、同じ単元 → 同じ冊 → 同じ教科の順に、
// 問題ごとに決まった種で選ぶ（同じ語句はいつも同じ選択肢。requests/2026-12-01-term-quiz-same-kind.json）。
export const termKind = (term) => TERM_KINDS[term?.id] ?? null

// 語句の名前の書き方のゆれをそろえる（・＝の有無、洲と州、蔣と蒋、ヴとブ、長音）。
const SPELLING_KEYS = new Map()
const spellingKey = (name) => {
  const text = String(name ?? '')
  let key = SPELLING_KEYS.get(text)
  if (key === undefined) {
    key = text.normalize('NFKC')
      .replace(/[\s・･=＝]/g, '').replace(/洲/g, '州').replace(/蔣/g, '蒋')
      .replace(/ヴァ/g, 'バ').replace(/ヴィ/g, 'ビ').replace(/ヴェ/g, 'ベ').replace(/ヴォ/g, 'ボ').replace(/ヴ/g, 'ブ').replace(/ー/g, '')
    SPELLING_KEYS.set(text, key)
  }
  return key
}
// 送りがなと「の」を除いた形（「日比谷焼き打ち事件」と「日比谷焼打ち事件」、「沖縄の返還」と「沖縄返還」）。3字以上残るときだけ使う。
const kanaFreeKey = (name) => spellingKey(name).replace(/[ぁ-ゖ]/g, '')
const SAME_THING_GROUP = new Map()
TERM_SAME_THINGS.forEach((group, index) => { for (const name of group) SAME_THING_GROUP.set(spellingKey(name), index) })
// くくりの語と、その中のもの（「文化財」と「国宝」、「元寇」と「文永の役」）。どちら向きでも並べない。
const BROADER_PAIRS = new Set()
for (const [broad, ...narrows] of TERM_BROADER) {
  for (const narrow of narrows) {
    BROADER_PAIRS.add(`${spellingKey(broad)}|${spellingKey(narrow)}`)
    BROADER_PAIRS.add(`${spellingKey(narrow)}|${spellingKey(broad)}`)
  }
}
// 打ち消しの頭（非金属と金属、無脊椎動物と脊椎動物）は別のものなので、誤りの選択肢にしてよい。
const OPPOSITE_HEAD = /^(非|無|不|反|逆|半|副|亜|弱|強|陰|陽)$/

/**
 * 2つの語句を同じ問題の選択肢に並べると、どちらも正しくなるか（2026-12-09）。同じものの別の書き方か、
 * 一方がもう一方の一種（「大仙古墳」は「古墳」の一種、「寒冷前線」は「前線」の一種）のとき。
 */
/** 2つの語句が同じものの別の書き方か（・＝の有無、送りがな、TERM_SAME_THINGS）。 */
export function termNamesSame(a, b) {
  const ka = spellingKey(a)
  const kb = spellingKey(b)
  if (!ka || !kb) return false
  if (ka === kb) return true
  const fa = kanaFreeKey(a)
  if (fa.length >= 3 && fa === kanaFreeKey(b)) return true
  return SAME_THING_GROUP.has(ka) && SAME_THING_GROUP.get(ka) === SAME_THING_GROUP.get(kb)
}

export function termNamesClash(a, b) {
  if (termNamesSame(a, b)) return true
  const ka = spellingKey(a)
  const kb = spellingKey(b)
  if (!ka || !kb) return false
  if (BROADER_PAIRS.has(`${ka}|${kb}`)) return true
  const [short, long] = ka.length <= kb.length ? [ka, kb] : [kb, ka]
  if (short.length >= 2 && long.endsWith(short)) {
    const head = long.slice(0, long.length - short.length)
    return !OPPOSITE_HEAD.test(head) && !TERM_DISTINCT_TAILS.has(`${head}|${short}`)
  }
  return false
}
// 語の終わりが同じでも、一方がもう一方の一種ではない組（「加速度」は「速度」の一種ではない）。
const TERM_DISTINCT_TAILS = new Set(['加|速度', '硫化|水素', '細|菌類', '電子|ボルト', 'しまなみ|海道', '東|海道'])

/** 語句テストで誤りの選択肢にしてよい種類（同じ種類と、足りないときに順にたどる近い種類。termKinds.js の TERM_KIND_FALLBACK）。 */
export const termDistractorKinds = (term) => {
  const kinds = [termKind(term)]
  for (let next = TERM_KIND_FALLBACK[kinds[0]]; next && !kinds.includes(next); next = TERM_KIND_FALLBACK[next]) kinds.push(next)
  const last = TERM_KIND_LAST_FALLBACK[kinds[0]]
  if (last && !kinds.includes(last)) kinds.push(last)
  return kinds
}

// 教科・種類ごとの語句（誤りの選択肢を選ぶたびに全語句を見ないように、はじめに1回だけ分ける）。
let TERMS_BY_SUBJECT_KIND = null
const termsOfKind = (subject, kind) => {
  if (!TERMS_BY_SUBJECT_KIND) {
    TERMS_BY_SUBJECT_KIND = new Map()
    for (const term of ALL_SUBJECT_TERMS) {
      const key = `${term.subject}:${termKind(term)}`
      if (!TERMS_BY_SUBJECT_KIND.has(key)) TERMS_BY_SUBJECT_KIND.set(key, [])
      TERMS_BY_SUBJECT_KIND.get(key).push(term)
    }
  }
  return TERMS_BY_SUBJECT_KIND.get(`${subject}:${kind}`) ?? []
}

function distractorTerms(term, count = 3) {
  const pools = []
  for (const kind of termDistractorKinds(term)) {
    const candidates = termsOfKind(term.subject, kind).filter((other) => other.id !== term.id && !termNamesClash(other.term, term.term))
    pools.push(candidates.filter((other) => other.unitId === term.unitId))
    pools.push(candidates.filter((other) => other.unitId !== term.unitId && other.book === term.book))
    pools.push(candidates.filter((other) => other.book !== term.book))
  }
  const picked = []
  for (const pool of pools) {
    for (const other of seededShuffle(pool, term.id)) {
      if (picked.length >= count) break
      // 誤りの選択肢どうしは、同じものの別の書き方だけを避ける（くくりとその中のもの同士は、どちらも誤りなので並んでよい）。
      if (!picked.some((entry) => termNamesSame(entry.term, other.term))) picked.push(other)
    }
  }
  return picked
}

export function termQuestion(term) {
  if (!term) return null
  const options = [term, ...distractorTerms(term)]
  return Object.freeze({
    id: term.id,
    termId: term.id,
    unitId: term.unitId,
    subject: term.subject,
    text: term.meaning,
    choices: Object.freeze(options.map((option) => option.term)),
    answer: term.term,
    notes: Object.freeze(Object.fromEntries(options.map((option) => [option.term, option.meaning]))),
  })
}

// ── 語句を書いて答える（社会の語句テストの「書く」）。─────────────────────────

/** 書いた語句をくらべる形にそろえる（全角・半角、空白、中黒「・」、かっこの書き方のちがいを無視する）。 */
export const normalizeWrittenTerm = (text) => String(text ?? '')
  .normalize('NFKC')
  .replace(/[\s・･]/g, '')
  .replace(/[「」『』]/g, '')

/** 語句を書いて答えるときに正解にする書き方（語句そのものと、別の書き方）。 */
export function termWriteAnswers(term) {
  if (!term) return []
  return [...new Set([term.term, ...(term.accept ?? [])])]
}

/** 書いた答えが語句と合っているか。 */
export function checkTermWrite(term, text) {
  const written = normalizeWrittenTerm(text)
  if (!written) return false
  return termWriteAnswers(term).some((answer) => normalizeWrittenTerm(answer) === written)
}

/** 語句を書いて答えられる教科（意味の文に語句が入っていないことを全語句で確かめた教科）。 */
export const TERM_WRITE_SUBJECTS = Object.freeze(['social', 'science'])

// ── 出題の選び方（全教材共通の出題順・出題バランス） ─────────────────────────────

/** 暗記カードの束。記録（SRS）から全教材共通の出題順に並べ、出題バランスで未学習と復習を混ぜる。 */
export function pickSubjectTerms(ids, { srs = {}, size = 20, freshShare = null, preserveOrder = false, now = Date.now() } = {}) {
  const selected = [...new Set(ids ?? [])].map(getSubjectTerm).filter(Boolean)
  const ordered = preserveOrder
    ? selected
    : mixItemsForStudy(orderForStudy(selected, srs, { purpose: 'study', now }), srs, { freshShare, size, now })
  return size > 0 ? ordered.slice(0, size) : ordered
}

/** 語句テストの問題。問題ごとの結果（contentQuizResults）と語句の記録から出題順を決める。 */
export function pickSubjectTermQuestions(ids, { subject, srs = {}, quizResults = {}, size = 20, freshShare = null, preserveOrder = false, now = Date.now() } = {}) {
  const terms = [...new Set(ids ?? [])].map(getSubjectTerm).filter(Boolean)
  const questions = terms.map(termQuestion)
  if (preserveOrder) return size > 0 ? questions.slice(0, size) : questions
  const ranked = mixRankedForStudy(rankQuestionsForStudy(questions, {
    quizResults,
    quizDomain: SUBJECTS[subject]?.termDomain,
    srs,
    itemIdOf: (question) => question.termId,
    now,
  }), { freshShare, stockOf: questionMixStockOf })
  return pickInStudyOrder(ranked, size > 0 ? size : ranked.length).slice(0, size > 0 ? size : undefined)
}

/** 演習の問題。単元の中は基礎 → 標準 → 入試の順を保ったまま、問題ごとの結果から出題順を決める。 */
export function pickSubjectPractice(questions, { subject, quizResults = {}, size = 10, freshShare = null, mixed = false, now = Date.now() } = {}) {
  const ranked = rankQuestionsForStudy(questions, {
    quizResults,
    quizDomain: SUBJECTS[subject]?.practiceDomain,
    rng: mixed ? Math.random : null,
    now,
  })
  const limit = size > 0 ? size : ranked.length
  return pickInStudyOrder(mixRankedForStudy(ranked, { freshShare, stockOf: questionMixStockOf }), limit)
}

/** 開いた範囲の演習問題（単元・冊・教科全体、段階の指定つき）。 */
export function practicePool({ subject, unitId = null, bookId = null, level = 'all', ids = null } = {}) {
  if (Array.isArray(ids) && ids.length) return ids.map(getSubjectQuestion).filter(Boolean)
  const base = unitId ? unitQuestions(unitId) : subjectQuestions(subject, bookId)
  return base.filter((question) => level === 'all' || question.level === level)
}

export const PRACTICE_LEVEL_ORDER = PRACTICE_LEVEL_IDS

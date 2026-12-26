// 現代文の読み方（ルールと読解問題）の入口。画面と検査はここから読む。
import { GENDAI_PASSAGES as BASIC_PASSAGES } from './passages.js'
import { GENDAI_IBARAKI_PASSAGES } from './passages-ibaraki.js'
import { GENDAI_COMMON_PASSAGES } from './passages-common.js'
import { GENDAI_PRIVATE_PASSAGES } from './passages-private.js'
import { materialTexts as materialTextsOf } from './build.js'
import { GENDAI_COURSE_IDS, GENDAI_KINDS, GENDAI_RULES, GENDAI_RULES_BY_ID, GENDAI_RULE_PHASES } from './rules.js'

export { GENDAI_COURSE_IDS, GENDAI_KINDS, GENDAI_RULES, GENDAI_RULES_BY_ID, GENDAI_RULE_PHASES }
export { getGendaiRulePhase, gendaiRulesByPhase, gendaiRulesForCourse } from './rules.js'
export { materialTexts } from './build.js'

// 高校入試用と大学入試用の2コース（requests/2026-12-05-gendai-exam-courses.json）。
// 高校入試は茨城県立入試、大学入試は共通テストと難関私立大学の問題の形に合わせる。
export const GENDAI_COURSES = Object.freeze([
  Object.freeze({ id: 'high', label: '高校入試', target: '茨城県立入試', tracks: Object.freeze(['ibaraki', 'basic']), choices: 4 }),
  Object.freeze({ id: 'univ', label: '大学入試', target: '共通テスト・難関私立大学', tracks: Object.freeze(['common', 'private']), choices: 5 }),
])
export const GENDAI_COURSES_BY_ID = Object.freeze(Object.fromEntries(GENDAI_COURSES.map((course) => [course.id, course])))

// reference は、作りを参考にした入試の名前（画面の〔参考：◯◯〕）。難関私大型は学校の記録がなく、基礎は入試をもとにしていない。
// 入試の型ごとのまとまり。minChars・minLessons は書き足す本文の決まり（検査で確かめる）。
export const GENDAI_TRACKS = Object.freeze({
  ibaraki: Object.freeze({ id: 'ibaraki', course: 'high', label: '茨城県立入試型', reference: '茨城県', description: '小説と論説文を読み、記号選択と抜き出しで答える。論説文は、ノートや話し合いと組み合わせて読む。', minChars: 1500, minLessons: 6 }),
  basic: Object.freeze({ id: 'basic', course: 'high', label: '基礎', description: '短い本文で、読み方のルールを3つずつ確かめる。', minChars: 150, minLessons: 3 }),
  common: Object.freeze({ id: 'common', course: 'univ', label: '共通テスト型', reference: '共通テスト', description: '論理的な文章（複数の文章）・文学的な文章・実用的な文章（図表）を読み、5つの選択肢から選ぶ。', minChars: 2500, minLessons: 5 }),
  private: Object.freeze({ id: 'private', course: 'univ', label: '難関私大型', description: '長い評論を読み、5つの選択肢・抜き出し・内容合致で答える。', minChars: 3500, minLessons: 6 }),
})

// 初めからある10本は、高校入試コースの基礎に入れる。
const basic = BASIC_PASSAGES.map((passage) => Object.freeze({ ...passage, course: 'high', track: 'basic' }))
export const GENDAI_PASSAGES = Object.freeze([...GENDAI_IBARAKI_PASSAGES, ...basic, ...GENDAI_COMMON_PASSAGES, ...GENDAI_PRIVATE_PASSAGES])

export function gendaiPassagesForCourse(courseId) {
  return GENDAI_PASSAGES.filter((passage) => passage.course === courseId)
}

export function gendaiPassagesForTrack(trackId) {
  return GENDAI_PASSAGES.filter((passage) => passage.track === trackId)
}

// 記録（contentQuizResults）の教材名。問題の id は「本文id#ルールid」。
export const GENDAI_QUIZ_DOMAIN = 'gendai'

export const GENDAI_PASSAGES_BY_ID = Object.freeze(Object.fromEntries(GENDAI_PASSAGES.map((passage) => [passage.id, passage])))

export function getGendaiPassage(id) {
  return GENDAI_PASSAGES_BY_ID[id] ?? null
}

// 本文の中での問題の名前。初めからある10本はルールの id（記録の id を変えないため）、書き足した本文は q1・q2…。
export function gendaiLessonKey(lesson) {
  return lesson.id ?? lesson.rule
}

export function gendaiQuestionId(passage, lesson) {
  return `${passage.id}#${gendaiLessonKey(lesson)}`
}

// 抜き出しの答えは、空白をのぞいて本文の語句と同じなら正解。
const normalizeExtract = (text) => String(text ?? '').replace(/[\s\u3000]/gu, '')

// 答えが正解か（選ぶ問題は選んだ選択肢の文、抜き出しは打った文字）。
export function gendaiIsCorrect(lesson, answer) {
  if (answer == null) return false
  if (lesson.type === 'extract') {
    const given = normalizeExtract(answer)
    return given.length > 0 && [lesson.answerText, ...(lesson.accept ?? [])].some((text) => normalizeExtract(text) === given)
  }
  return answer === lesson.choices[lesson.answer][0]
}

export const GENDAI_QUESTION_IDS = Object.freeze(
  GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => gendaiQuestionId(passage, lesson))),
)

// 段落ごとに、文とその番号（0から）をまとめる。
export function gendaiParagraphs(passage) {
  const paragraphs = []
  passage.sentences.forEach((item, index) => {
    if (item.paragraphStart || paragraphs.length === 0) paragraphs.push([])
    paragraphs[paragraphs.length - 1].push({ item, index })
  })
  return paragraphs
}

// 本文の文字数（句読点をふくむ）。
export function gendaiCharCount(passage) {
  return passage.sentences.reduce((sum, item) => sum + item.text.length, 0)
}

// 資料（ノート・話し合い・図表）をふくめた文字数。
export function gendaiTotalCharCount(passage) {
  return gendaiCharCount(passage) + (passage.materials ?? []).reduce((sum, material) => sum + materialTextsOf(material).join('').length, 0)
}

// ルールごとに、そのルールを学ぶ問題（本文と問題の番号）。courseId を渡すとそのコースの本文だけ。
export function gendaiLessonsForRule(ruleId, courseId = null) {
  const found = []
  for (const passage of GENDAI_PASSAGES) {
    if (courseId && passage.course !== courseId) continue
    passage.lessons.forEach((lesson, index) => {
      if (lesson.rule === ruleId) found.push({ passage, lesson, index })
    })
  }
  return found
}

// 文を、傍線部・空欄の印のついた部品の並びに分ける。
// 戻り値は { text } か { text, mark: 'A' } か { text, blank: 'X' } の並び。
export function gendaiSentenceParts(passage, index) {
  const text = passage.sentences[index].text
  const spans = [
    ...(passage.marks ?? []).filter((mark) => mark.sentence === index).map((mark) => ({ ...mark, kind: 'mark' })),
    ...(passage.blanks ?? []).filter((blank) => blank.sentence === index).map((blank) => ({ ...blank, kind: 'blank' })),
  ]
    .map((span) => ({ ...span, start: text.indexOf(span.text) }))
    .filter((span) => span.start >= 0)
    .sort((a, b) => a.start - b.start)
  const parts = []
  let cursor = 0
  for (const span of spans) {
    if (span.start < cursor) continue
    if (span.start > cursor) parts.push({ text: text.slice(cursor, span.start) })
    parts.push(span.kind === 'mark' ? { text: span.text, mark: span.id } : { text: span.text, blank: span.id })
    cursor = span.start + span.text.length
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) })
  return parts
}

// 選択肢を見せる順。正解がいつも同じ位置にならないよう、問題ごとに決まった順に並べかえる。
// 段落の番号のように順に並べるほうが分かりやすい問題（keepChoiceOrder）は、そのままの順で見せる。
export function gendaiChoiceOrder(passage, lesson) {
  if (lesson.type === 'extract') return []
  const order = lesson.choices.map((_, index) => index)
  if (lesson.keepChoiceOrder) return order
  // 問題の id から決まる数（FNV-1a）で並べる。同じ問題はいつも同じ順になる。
  let seed = 2166136261
  for (const char of gendaiQuestionId(passage, lesson)) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0
    seed = Math.imul(seed ^ (seed >>> 13), 3266489909) >>> 0
    const j = (seed >>> 8) % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export const GENDAI_CHOICE_LABELS = Object.freeze(['ア', 'イ', 'ウ', 'エ', 'オ'])

// 問題の一覧（進み具合の数え方に使う）。
export const GENDAI_QUESTIONS = Object.freeze(
  GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => Object.freeze({
    id: gendaiQuestionId(passage, lesson),
    passageId: passage.id,
    course: passage.course,
    rule: lesson.rule,
  }))),
)
